/**
 * ============================================================================
 * ♫ 高八度清脆水晶八音盒引擎 V2 (js/music.js)
 * - 还原真实 Sankyo 18 音机械八音盒声学特征：
 *   1) C 大调高八度清脆银铃音区 (G5 = 784Hz ~ G6 = 1568Hz)，彻底告别低沉电子风琴感
 *   2) 三层物理金属音齿泛音包络：2.5ms 拨齿瞬态冲击 + 5.4倍频非谐波金属清脆“叮”声 + 快速自然衰减（绝不糊音）
 *   3) 真实立体声卷积混响 (ConvolverNode 丝绒厅堂脉冲响应)，无任何突兀回声延迟
 *   4) 严格校准 3/4 拍《Happy Birthday》原版乐谱与轻巧分解和弦伴奏
 * ============================================================================
 */

window.MusicBox = (function () {
  let ctx = null;
  let masterGain = null;
  let duckGain = null;
  let compressor = null;
  let dryGain = null;
  let wetGain = null;
  let convolver = null;
  let isPlaying = false;
  let isMuted = false;
  let suspendTimer = null;
  let loopTimer = null;
  let activeNodes = [];
  let htmlAudio = null;
  let routeGain = null;
  let presenceEq = null;
  let outTrim = null;
  let pausedByHidden = false;
  let headphoneMode = false;

  // 两套输出响度：手机外放要够响，蓝牙/有线耳机要回到原版音量（避免太大声刺耳）
  const ROUTE_PRESETS = {
    speaker:   { gain: 36.0, eqDb: 6.0, threshold: -8, knee: 2, ratio: 20, release: 0.35, trim: 0.95, htmlVol: 1.0 },
    headphone: { gain: 1.6,  eqDb: 0.0, threshold: -1,  knee: 0, ratio: 2,  release: 0.20, trim: 1.00, htmlVol: 0.45 }
  };

  // 蓝牙 / 有线耳机设备名（排除 Android 机身自带的 "Headset earpiece" / "Speakerphone"）
  const HEADPHONE_RE = /airpods|beats|bluetooth|headset|headphone|hands-?free|buds|earphone|wireless|耳机|耳麦|\bbt\b/i;
  const BUILTIN_RE = /earpiece|speakerphone|built-in|internal|iphone|内置|扬声器|听筒/i;

  function isHeadphoneLabel(label) {
    return !!label && HEADPHONE_RE.test(label) && !BUILTIN_RE.test(label);
  }

  function applyRouteSettings(immediate) {
    if (!ctx || !routeGain) return;
    const p = headphoneMode ? ROUTE_PRESETS.headphone : ROUTE_PRESETS.speaker;
    const t = ctx.currentTime;
    if (immediate) {
      routeGain.gain.setValueAtTime(p.gain, t);
      presenceEq.gain.setValueAtTime(p.eqDb, t);
      outTrim.gain.setValueAtTime(p.trim, t);
    } else {
      [[routeGain.gain, p.gain], [presenceEq.gain, p.eqDb], [outTrim.gain, p.trim]].forEach(function (pair) {
        pair[0].cancelScheduledValues(t);
        pair[0].setTargetAtTime(pair[1], t, 0.12);
      });
    }
    compressor.threshold.setValueAtTime(p.threshold, t);
    compressor.knee.setValueAtTime(p.knee, t);
    compressor.ratio.setValueAtTime(p.ratio, t);
    compressor.release.setValueAtTime(p.release, t);
  }

  function setHeadphoneMode(on) {
    on = !!on;
    if (on === headphoneMode) return;
    headphoneMode = on;
    applyRouteSettings(false);
    if (htmlAudio) {
      const baseVol = (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.volume) || 0.65;
      htmlAudio.volume = Math.min(1, baseVol * (on ? ROUTE_PRESETS.headphone.htmlVol : ROUTE_PRESETS.speaker.htmlVol));
    }
  }

  // 尽力检测当前是否连着耳机：浏览器只有在授权过麦克风后才给出设备名（iOS 未授权前无法判断，默认按外放处理）
  function refreshOutputRoute() {
    const md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return;
    md.enumerateDevices().then(function (devs) {
      const audioDevs = devs.filter(function (d) { return d.kind === "audiooutput" || d.kind === "audioinput"; });
      const hasLabels = audioDevs.some(function (d) { return !!d.label; });
      if (!hasLabels) return; // 未授权，保持当前模式
      const outs = audioDevs.filter(function (d) { return d.kind === "audiooutput"; });
      let found;
      if (outs.length > 0 && outs.some(function (d) { return !!d.label; })) {
        // Chrome 等提供输出设备列表：看默认输出设备
        const def = outs.find(function (d) { return d.deviceId === "default"; }) || outs[0];
        found = isHeadphoneLabel(def.label);
      } else {
        // iOS Safari 不列输出设备：有蓝牙/有线耳麦输入即视为耳机在用
        found = audioDevs.some(function (d) { return isHeadphoneLabel(d.label); });
      }
      setHeadphoneMode(found);
    }).catch(function () {});
  }

  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener("devicechange", refreshOutputRoute);
  }
  refreshOutputRoute();

  // 切到别的 App / 别的标签页 / 锁屏：音乐立即暂停；回到网页后自动接着播放
  function pauseForHidden() {
    if (!isPlaying && !(htmlAudio && !htmlAudio.paused)) {
      if (ctx && ctx.state === "running") ctx.suspend().catch(function () {});
      return;
    }
    pausedByHidden = true;
    isPlaying = false;
    clearTimeout(loopTimer);
    clearScheduledNodes();
    if (htmlAudio) htmlAudio.pause();
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(0.0, now);
      ctx.suspend().catch(function () {});
    }
  }

  function resumeAfterHidden() {
    if (document.hidden) return;
    if (!pausedByHidden) {
      if (isPlaying && !isMuted && ctx && ctx.state !== "running") ctx.resume().catch(function () {});
      return;
    }
    pausedByHidden = false;
    if (!isMuted) start();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseForHidden();
    else resumeAfterHidden();
  });
  window.addEventListener("pagehide", pauseForHidden);
  window.addEventListener("pageshow", resumeAfterHidden);

  // iOS 回到页面时若不允许自动恢复 AudioContext，第一次触摸屏幕时补唤醒
  function unlockOnGesture() {
    if (document.hidden || isMuted || !isPlaying || !ctx) return;
    if (ctx.state !== "running") ctx.resume().catch(function () {});
  }
  document.addEventListener("touchend", unlockOnGesture, true);
  document.addEventListener("click", unlockOnGesture, true);

  // C 大调清脆高八度水晶八音盒音阶频率表
  const NOTE_FREQ = {
    F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98, C7: 2093.00
  };

  // 纯正 C 大调 3/4 拍八音盒编曲：[音名, 起始拍, 力度]
  const SCORE = [
    // 轻盈前奏琶音
    ["C5", 0.0, 0.32], ["E5", 0.45, 0.35], ["G5", 0.90, 0.38], ["C6", 1.35, 0.44],

    // 第 1 句：Hap-py | Birth-day to | you ~
    ["G5", 2.50, 0.78], ["G5", 3.18, 0.68],
    ["A5", 3.50, 0.90], ["C5", 3.50, 0.30], ["F5", 4.00, 0.24],
    ["G5", 4.50, 0.82], ["E5", 4.50, 0.28],
    ["C6", 5.50, 0.92], ["E5", 5.50, 0.30],
    ["B5", 6.50, 0.88], ["G4", 6.50, 0.30], ["D5", 7.25, 0.26], ["G5", 7.85, 0.24],

    // 第 2 句：Hap-py | Birth-day to | you ~
    ["G5", 8.50, 0.78], ["G5", 9.18, 0.68],
    ["A5", 9.50, 0.90], ["D5", 9.50, 0.28],
    ["G5", 10.50, 0.82], ["B4", 10.50, 0.26],
    ["D6", 11.50, 0.94], ["F5", 11.50, 0.30],
    ["C6", 12.50, 0.90], ["C5", 12.50, 0.32], ["E5", 13.25, 0.28], ["G5", 13.85, 0.25],

    // 第 3 句：Hap-py | Birth-day dear | Star ~ (带八音盒自然呼吸延长)
    ["G5", 14.50, 0.80], ["G5", 15.18, 0.70],
    ["G6", 15.50, 0.98], ["C5", 15.50, 0.32], ["E5", 15.56, 0.30],
    ["E6", 16.50, 0.86], ["G5", 16.50, 0.28],
    ["C6", 17.50, 0.86], ["E5", 17.50, 0.28],
    ["B5", 18.50, 0.84], ["F4", 18.50, 0.30], ["D5", 19.00, 0.24],
    ["A5", 19.55, 0.86], ["C5", 19.55, 0.28], ["F5", 20.15, 0.24],

    // 第 4 句：Hap-py | Birth-day to | you ~
    ["F6", 21.00, 0.84], ["F6", 21.68, 0.74],
    ["E6", 22.00, 0.92], ["G4", 22.00, 0.30], ["C5", 22.05, 0.28],
    ["C6", 23.00, 0.84], ["E5", 23.00, 0.28],
    ["D6", 24.00, 0.90], ["G4", 24.00, 0.30], ["B4", 24.05, 0.26],
    ["C6", 25.05, 0.96], ["C5", 25.00, 0.34], ["E5", 25.06, 0.32], ["G5", 25.12, 0.32],

    // 晶莹尾奏小泛音
    ["G5", 26.20, 0.36], ["C6", 26.75, 0.38], ["E6", 27.30, 0.36], ["G6", 27.90, 0.32]
  ];

  const BEAT_SEC = 0.50; // 轻巧灵动的八音盒节拍速度
  const TOTAL_BEATS = 30.5;

  // 生成平滑细腻的立体声丝绒厅堂混响脉冲（完全替代生硬回声延迟！）
  function createVelvetReverbImpulse(audioCtx, durationSec) {
    const rate = audioCtx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = audioCtx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // 早期轻微渐入 + 指数衰减柔光空气尾音
        const env = Math.pow(1 - t, 3.2) * Math.min(1, i / (rate * 0.012));
        const white = (Math.random() * 2 - 1);
        lp = lp * 0.72 + white * 0.28; // 柔和低通滤波，去掉刺耳高频噪点
        data[i] = lp * env * 0.55;
      }
    }
    return impulse;
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      // iOS 弹出麦克风权限框或蓝牙切换 A2DP/HFP 通话路由时会短暂把音乐 AudioContext 置为 interrupted，自动恢复确保音量不掉、不中断
      ctx.onstatechange = function () {
        if (!document.hidden && !isMuted && isPlaying && ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
          ctx.resume().catch(function () {});
        }
      };

      const cfgVol = (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.volume) || 0.65;

      masterGain = ctx.createGain();
      masterGain.gain.value = 1.0;
      masterGain.connect(ctx.destination);

      // 最末端软削波保险：只在 -1.4 dBFS 以上起作用，挡住限幅器起音瞬间的过冲，外放绝不爆音
      const safetyClip = ctx.createWaveShaper();
      const curveLen = 2048;
      const curve = new Float32Array(curveLen);
      for (let i = 0; i < curveLen; i++) {
        const x = (i / (curveLen - 1)) * 2 - 1;
        const ax = Math.abs(x);
        const y = ax <= 0.85 ? ax : 0.85 + 0.13 * Math.tanh((ax - 0.85) / 0.13);
        curve[i] = x < 0 ? -y : y;
      }
      safetyClip.curve = curve;
      safetyClip.oversample = "2x";
      safetyClip.connect(masterGain);

      duckGain = ctx.createGain();
      duckGain.gain.value = 1.0;
      duckGain.connect(safetyClip);

      // 输出路由母带链：routeGain → presenceEq → compressor
      // 手机外放：大幅推高 + 2.6kHz 清亮穿透增益 + 限幅器（不破音）
      // 蓝牙/有线耳机：回到原版八音盒的音量，几乎不压缩
      outTrim = ctx.createGain();
      outTrim.connect(duckGain);

      compressor = ctx.createDynamicsCompressor();
      compressor.attack.setValueAtTime(0.001, ctx.currentTime);
      compressor.connect(outTrim);

      presenceEq = ctx.createBiquadFilter();
      presenceEq.type = "peaking";
      presenceEq.frequency.setValueAtTime(2600, ctx.currentTime);
      presenceEq.Q.setValueAtTime(0.8, ctx.currentTime);
      presenceEq.connect(compressor);

      routeGain = ctx.createGain();
      routeGain.connect(presenceEq);

      applyRouteSettings(true);

      // 原版八音盒干/湿比例
      dryGain = ctx.createGain();
      dryGain.gain.value = cfgVol * 0.52;

      wetGain = ctx.createGain();
      wetGain.gain.value = cfgVol * 0.24;

      convolver = ctx.createConvolver();
      convolver.buffer = createVelvetReverbImpulse(ctx, 1.45);

      dryGain.connect(routeGain);
      convolver.connect(wetGain);
      wetGain.connect(routeGain);
    }
    if (!document.hidden && (ctx.state === "suspended" || ctx.state === "interrupted")) {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  // 触发单根机械八音盒金属音齿（清脆瞬态拨击 + 短促清亮余韵，绝不拖泥带水）
  function pluckMusicBoxPin(freq, startTime, velocity) {
    if (!ctx || !freq || velocity <= 0) return;

    // 1. 音齿主谐振（清亮高音正弦波，先快速回落再轻柔消散）
    const oscMain = ctx.createOscillator();
    const gMain = ctx.createGain();
    oscMain.type = "sine";
    oscMain.frequency.setValueAtTime(freq, startTime);

    const peak = velocity * 0.34;
    gMain.gain.setValueAtTime(0.0001, startTime);
    gMain.gain.linearRampToValueAtTime(peak, startTime + 0.0028);
    gMain.gain.exponentialRampToValueAtTime(peak * 0.26, startTime + 0.13);
    gMain.gain.exponentialRampToValueAtTime(0.0004, startTime + 0.92);

    oscMain.connect(gMain);
    gMain.connect(dryGain);
    gMain.connect(convolver);
    oscMain.start(startTime);
    oscMain.stop(startTime + 0.96);

    // 2. 高八度水晶泛音（赋予晶莹剔透感）
    const oscOct = ctx.createOscillator();
    const gOct = ctx.createGain();
    oscOct.type = "sine";
    oscOct.frequency.setValueAtTime(freq * 2.0, startTime);

    gOct.gain.setValueAtTime(0.0001, startTime);
    gOct.gain.linearRampToValueAtTime(velocity * 0.085, startTime + 0.002);
    gOct.gain.exponentialRampToValueAtTime(0.0003, startTime + 0.24);

    oscOct.connect(gOct);
    gOct.connect(dryGain);
    gOct.connect(convolver);
    oscOct.start(startTime);
    oscOct.stop(startTime + 0.26);

    // 3. 机械音梳金属拨齿瞬态泛音 (5.41 倍非整倍频，仅持续 32ms，还原真实八音盒“叮”的金属敲击质感！)
    if (freq * 5.41 < 16000) {
      const oscPin = ctx.createOscillator();
      const gPin = ctx.createGain();
      oscPin.type = "sine";
      oscPin.frequency.setValueAtTime(freq * 5.41, startTime);

      gPin.gain.setValueAtTime(0.0001, startTime);
      gPin.gain.linearRampToValueAtTime(velocity * 0.048, startTime + 0.0015);
      gPin.gain.exponentialRampToValueAtTime(0.0002, startTime + 0.034);

      oscPin.connect(gPin);
      gPin.connect(dryGain);
      oscPin.start(startTime);
      oscPin.stop(startTime + 0.038);
      activeNodes.push(oscPin);
    }

    activeNodes.push(oscMain, oscOct);
  }

  function clearScheduledNodes() {
    while (activeNodes.length > 0) {
      const n = activeNodes.pop();
      try { n.stop(); n.disconnect(); } catch (e) {}
    }
  }

  function scheduleSongIteration() {
    if (!isPlaying || !ctx) return;
    clearScheduledNodes();
    const baseTime = ctx.currentTime + 0.06;

    SCORE.forEach(function (item) {
      const f = NOTE_FREQ[item[0]];
      if (f && item[2] > 0) {
        pluckMusicBoxPin(f, baseTime + item[1] * BEAT_SEC, item[2]);
      }
    });

    loopTimer = setTimeout(scheduleSongIteration, TOTAL_BEATS * BEAT_SEC * 1000);
  }

  // 火漆开启 / 卡片翻面的清脆水晶星尘音
  function playSparkleChime() {
    if (isMuted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + 0.01;
    [1046.50, 1318.51, 1567.98, 2093.00].forEach(function (f, i) {
      pluckMusicBoxPin(f, now + i * 0.055, 0.34);
    });
  }

  // 戳一戳星星人 / 琳娜贝儿 / 丝带礼盒的 Q 弹俏皮八音盒跳跳音
  function playCharmBounce(style) {
    if (isMuted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + 0.008;
    let notes;
    if (style === "linabell") {
      notes = [698.46, 880.00, 1046.50, 1396.91]; // 甜美暖粉 F 大七跳跃音
    } else if (style === "gift") {
      notes = [783.99, 987.77, 1174.66, 1567.98]; // 欢快拆礼盒 G 大调上行音
    } else if (style === "city" || style === "bayern") {
      notes = [659.25, 783.99, 1046.50, 1318.51]; // 看台欢呼 C 大调号角感上行音
    } else if (style === "ticket") {
      notes = [880.00, 1108.73, 1318.51, 1760.00]; // 检票成功 A 大调叮咚音
    } else {
      notes = [1046.50, 1567.98, 2093.00];        // 清脆高音小星星闪烁跳音
    }
    notes.forEach(function (f, i) {
      pluckMusicBoxPin(f, now + i * 0.044, 0.36);
    });
  }

  // 吹灭蜡烛许愿成真的梦幻水晶竖琴八音盒上行琶音
  function playWishGranted() {
    if (isMuted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + 0.02;
    const harpNotes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 2093.00];
    harpNotes.forEach(function (f, i) {
      pluckMusicBoxPin(f, now + i * 0.078, 0.36 + i * 0.015);
    });
  }

  let fwNoiseBuf = null;
  // 远处迪士尼城堡夜空烟花柔和绽放声（低通丝绒气音 + 仙女尘微闪泛音，绝不刺耳喧宾夺主）
  function playFireworkBloom(variant) {
    if (isMuted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + 0.01;
    if (!fwNoiseBuf) {
      const len = Math.floor(c.sampleRate * 0.28);
      fwNoiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = fwNoiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      }
    }
    const noise = c.createBufferSource();
    noise.buffer = fwNoiseBuf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(460, now);
    lp.frequency.exponentialRampToValueAtTime(125, now + 0.24);

    const ng = c.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.11, now + 0.016);
    ng.gain.exponentialRampToValueAtTime(0.0005, now + 0.26);

    noise.connect(lp);
    lp.connect(ng);
    ng.connect(dryGain);
    ng.connect(convolver);
    noise.start(now);
    noise.stop(now + 0.27);

    const sparkleSets = [
      [1318.51, 1567.98],
      [1174.66, 1760.00],
      [1567.98, 2093.00]
    ];
    const pair = sparkleSets[(variant || 0) % sparkleSets.length];
    pluckMusicBoxPin(pair[0], now + 0.03, 0.14);
    pluckMusicBoxPin(pair[1], now + 0.09, 0.12);
  }

  // Haaland #9 vs Olise #17 两套截然不同的专属庆祝音效
  function playGoalCelebration(player) {
    if (isMuted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + 0.01;
    if (player === "haaland") {
      // Haaland #9：三连发高燃大三和弦冲击号角音（象征帽子戏法！）
      const chords = [
        [523.25, 659.25, 783.99, 1046.50],
        [587.33, 739.99, 880.00, 1174.66],
        [783.99, 987.77, 1174.66, 1567.98, 2093.00]
      ];
      chords.forEach(function (ch, step) {
        ch.forEach(function (f, idx) {
          pluckMusicBoxPin(f, now + step * 0.14 + idx * 0.018, 0.46);
        });
      });
    } else {
      // Olise #17：优雅冷酷的大七和弦五冠流光泛音（呼应淡定大师风范）
      [698.46, 880.00, 1046.50, 1318.51, 1567.98, 2093.00].forEach(function (f, i) {
        pluckMusicBoxPin(f, now + i * 0.075, 0.42);
      });
    }
  }

  function start() {
    isMuted = false;
    if (suspendTimer) {
      clearTimeout(suspendTimer);
      suspendTimer = null;
    }
    const customMp3 = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.customMp3Path;
    if (customMp3 && customMp3.trim() !== "") {
      if (!htmlAudio) {
        htmlAudio = new Audio(customMp3);
        htmlAudio.loop = true;
      }
      htmlAudio.volume = Math.min(1, (window.BIRTHDAY_CONFIG.music.volume || 0.65) *
        (headphoneMode ? ROUTE_PRESETS.headphone.htmlVol : ROUTE_PRESETS.speaker.htmlVol));
      htmlAudio.play().catch(function () {});
      isPlaying = true;
      return true;
    }

    const c = ensureContext();
    if (!c) return false;
    if (masterGain) {
      masterGain.gain.cancelScheduledValues(c.currentTime);
      masterGain.gain.setValueAtTime(1.0, c.currentTime);
    }
    if (isPlaying) return true;
    isPlaying = true;
    clearTimeout(loopTimer);
    scheduleSongIteration();
    return true;
  }

  function stop(muteAll) {
    isPlaying = false;
    if (muteAll) isMuted = true;
    clearTimeout(loopTimer);
    clearScheduledNodes();
    if (ctx && masterGain && muteAll) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0, now + 0.025);
      if (suspendTimer) clearTimeout(suspendTimer);
      suspendTimer = setTimeout(function () {
        suspendTimer = null;
        if (isMuted && ctx && ctx.state === "running") {
          ctx.suspend().catch(function () {});
        }
      }, 45);
    }
    if (htmlAudio) {
      htmlAudio.pause();
    }
  }

  function toggle() {
    if (isPlaying) {
      stop(true);
      return false;
    } else {
      start();
      return true;
    }
  }

  // 许愿吹蜡烛期间轻柔压低背景音乐，防止手机外放干扰麦克风收音，吹灭瞬间恢复满音量
  function setDuck(ducked) {
    const baseVol = Math.min(1, ((window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.volume) || 0.65) *
      (headphoneMode ? ROUTE_PRESETS.headphone.htmlVol : ROUTE_PRESETS.speaker.htmlVol));
    if (htmlAudio) {
      htmlAudio.volume = ducked ? (baseVol * 0.28) : baseVol;
    }
    if (ctx && duckGain) {
      const now = ctx.currentTime;
      duckGain.gain.cancelScheduledValues(now);
      duckGain.gain.setValueAtTime(duckGain.gain.value, now);
      duckGain.gain.linearRampToValueAtTime(ducked ? 0.28 : 1.0, now + 0.18);
    }
  }

  return {
    start: start,
    stop: stop,
    toggle: toggle,
    setDuck: setDuck,
    setHeadphoneMode: setHeadphoneMode,
    refreshOutputRoute: refreshOutputRoute,
    get headphoneMode() { return headphoneMode; },
    playSparkleChime: playSparkleChime,
    playCharmBounce: playCharmBounce,
    playWishGranted: playWishGranted,
    playFireworkBloom: playFireworkBloom,
    playGoalCelebration: playGoalCelebration,
    getAudioContext: ensureContext,
    get isPlaying() { return isPlaying; }
  };
})();
