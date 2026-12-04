/**
 * ============================================================================
 * 🌌 3D 星光宇宙核心引擎 V2 (js/universe.js)
 * - 12,000 颗多尺度 HDR 发光粒子（璀璨星核 + 柔焦散景光斑 + 四芒星闪光）
 * - 1:1 复刻定稿预览图几何光影：
 *   1) 🎄 星愿树：高亮度奶油金双螺旋流光丝带 + 樱花粉树冠 + 底部四道同心土星光环 + 3D 抱星星星人
 *   2) 🎂 三层蛋糕：分明的三层粉金闪耀圆柱蛋糕 + 斜向樱花粉星环轨道 + 3D 抱 MAKE A WISH 蜡烛星星人
 *   3) ☄ 漫天星河：深空立体螺旋星云 + 漂浮拍立得宇宙
 * - 鼠标拖拽/单指滑动 360° 惯性旋转、滚轮/双指缩放自动散开与聚拢、双击切换、樱花粉星尘拖尾
 * ============================================================================
 */

(function () {
  const CFG = window.BIRTHDAY_CONFIG || {};
  const ART = window.UniverseArt;
  const MUSIC = window.MusicBox;

  const elEnvelopeStage = document.getElementById("envelope-stage");
  const elEnvelopeWrapper = document.getElementById("envelope-wrapper");
  const elWaxSealBtn = document.getElementById("wax-seal-btn");
  const elEnterBtn = document.getElementById("enter-universe-btn");
  const elUniverseStage = document.getElementById("universe-stage");

  const elMusicToggle = document.getElementById("btn-music-toggle");
  const elReopenLetter = document.getElementById("btn-reopen-letter");
  const elRandomCardBtn = document.getElementById("btn-random-card");
  const elCakeWishWrap = document.getElementById("cake-wish-wrap");
  const elWishBtn = document.getElementById("btn-wish-candle");
  const elWishFill = document.getElementById("wish-breath-fill");
  const elWishLabel = document.getElementById("wish-btn-label");

  const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);

  // ==================== 1. 背景深空星点与偶发流星划过层 (#sky-canvas) ====================
  const skyCanvas = document.getElementById("sky-canvas");
  const skyCtx = skyCanvas.getContext("2d");
  const skyStaticBuf = document.createElement("canvas");
  const skyStaticCtx = skyStaticBuf.getContext("2d");
  let skyStars = [];
  let skyW = window.innerWidth;
  let skyH = window.innerHeight;
  const meteors = [];
  let nextMeteorAt = performance.now() + 3200;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function initSkyStars() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    skyW = w;
    skyH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyCanvas.width = Math.floor(w * dpr);
    skyCanvas.height = Math.floor(h * dpr);
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    skyStaticBuf.width = skyCanvas.width;
    skyStaticBuf.height = skyCanvas.height;
    skyStaticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    skyStars = [];
    const count = w < 768 ? 180 : 320;
    for (let i = 0; i < count; i++) {
      skyStars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.08 ? (1.4 + Math.random() * 1.3) : (0.4 + Math.random() * 0.9),
        cross: Math.random() < 0.06,
        col: i % 3 === 0 ? "#ffe5c4" : (i % 3 === 1 ? "#f7cadb" : "#ffffff"),
        alpha: 0.25 + Math.random() * 0.65
      });
    }
    drawStaticSky(w, h);
    skyCtx.clearRect(0, 0, w, h);
    skyCtx.drawImage(skyStaticBuf, 0, 0, w, h);
  }

  function drawStaticSky(w, h) {
    skyStaticCtx.clearRect(0, 0, w, h);
    for (let i = 0; i < skyStars.length; i++) {
      const s = skyStars[i];
      skyStaticCtx.save();
      skyStaticCtx.globalAlpha = s.alpha;
      skyStaticCtx.fillStyle = s.col;
      if (s.cross) {
        const cr = s.r * 3.4;
        skyStaticCtx.translate(s.x, s.y);
        skyStaticCtx.beginPath();
        skyStaticCtx.moveTo(0, -cr);
        skyStaticCtx.quadraticCurveTo(0, 0, cr, 0);
        skyStaticCtx.quadraticCurveTo(0, 0, 0, cr);
        skyStaticCtx.quadraticCurveTo(0, 0, -cr, 0);
        skyStaticCtx.quadraticCurveTo(0, 0, 0, -cr);
        skyStaticCtx.fill();
      } else {
        skyStaticCtx.beginPath();
        skyStaticCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        skyStaticCtx.fill();
      }
      skyStaticCtx.restore();
    }
  }

  // 在夜空上半部远景生成一颗柔和细尾流星（每隔 4~8 秒偶尔划过，克制浪漫）
  function spawnMeteor() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fromRight = Math.random() < 0.68;
    const angle = fromRight
      ? (Math.PI * (0.78 + Math.random() * 0.07))   // 右上往左下斜掠
      : (Math.PI * (0.15 + Math.random() * 0.07));  // 左上往右下斜掠
    const speed = (w < 768 ? 8.5 : 11.5) + Math.random() * 3.5;
    meteors.push({
      x: fromRight ? (w * (0.35 + Math.random() * 0.58)) : (w * (0.08 + Math.random() * 0.52)),
      y: h * (0.04 + Math.random() * 0.26),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      tailLen: (w < 768 ? 95 : 145) + Math.random() * 45,
      age: 0,
      maxAge: 46 + Math.floor(Math.random() * 18)
    });
  }

  // ==================== 迪士尼城堡夜空浪漫烟花秀引擎（吹灭蜡烛后在远景夜空绽放） ====================
  const fwRockets = [];
  const fwSparks = [];
  const fwFlashes = [];
  let fireworkTimers = [];

  function clearScheduledFireworks() {
    while (fireworkTimers.length > 0) {
      clearTimeout(fireworkTimers.pop());
    }
    elUniverseStage.classList.remove("is-fireworks-playing");
  }

  function launchFireworkShell(startXRatio, targetXRatio, targetYRatio, shellType, soundVariant) {
    const sx = skyW * startXRatio;
    const sy = skyH * 0.72;
    const tx = skyW * targetXRatio;
    const ty = skyH * targetYRatio;
    fwRockets.push({
      sx: sx,
      sy: sy,
      cx: (sx + tx) * 0.5 + (tx - sx) * 0.25,
      cy: (sy + ty) * 0.46,
      tx: tx,
      ty: ty,
      x: sx,
      y: sy,
      hist: [[sx, sy]],
      prog: 0,
      speed: 0.025 + Math.random() * 0.006,
      shellType: shellType || "willow",
      soundVariant: soundVariant || 0
    });
  }

  // ---------- 琳娜贝儿四款实拍造型高密度星光烟花（500 星核精准还原神态与服饰道具！） ----------
  function ringPoints(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }

  function pushShapeSparks(x, y, pts, vScale, colFn, opts) {
    const o = opts || {};
    for (let i = 0; i < pts.length; i++) {
      const jitter = 0.97 + Math.random() * 0.06;
      fwSparks.push({
        x: x, y: y,
        vx: pts[i][0] * vScale * jitter,
        vy: pts[i][1] * vScale * jitter,
        drag: 0.958,
        gravity: o.gravity !== undefined ? o.gravity : 0.010,
        hist: [[x, y]],
        maxHist: o.maxHist || 4,
        col: colFn(i),
        width: o.width || 1.9,
        strobe: o.strobe !== undefined ? o.strobe : (i % 2 === 0),
        age: 0,
        maxAge: (o.maxAge || 96) + Math.floor(Math.random() * 14)
      });
    }
  }

  // 绽放蛋糕同源粉金星尘版琳娜贝儿烟花（前两发精致半身 + 压轴高清晰度全身张开双手欢呼款）
  function explodeLinaBellPoseShell(x, y, poseName, sizeMult) {
    const models = window.LINABELL_FW_MODELS;
    if (!models || !models.poses || !models.poses[poseName]) return;
    const arr = models.poses[poseName];
    const pal = models.palette;
    const mobile = skyW < 768;
    const baseRadius = mobile ? Math.min(skyW * 0.132, 52) : Math.min(skyH * 0.138, 94);
    const rad = baseRadius * (sizeMult || 1.0);
    const isFullBody = (poseName === "openArms");
    const jitter = isFullBody ? 0.20 : 1.0;

    for (let i = 0; i < arr.length; i += 3) {
      const nx = arr[i] / 1000;
      const ny = arr[i + 1] / 1000;
      const dx = nx * rad + (Math.random() - 0.5) * jitter;
      const dy = ny * rad + (Math.random() - 0.5) * jitter;
      const cIdx = arr[i + 2] || 0;
      const isKeySparkle = (cIdx === 2) || (ny < -0.78 && Math.random() < 0.22) || (Math.random() < 0.06);
      fwSparks.push({
        isPortrait: true,
        cx: x,
        cy: y,
        dx: dx,
        dy: dy,
        x: x,
        y: y,
        prevX: x,
        prevY: y,
        driftVx: (Math.random() - 0.5) * 0.60,
        driftVy: 0.26 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        col: pal[cIdx] || "#f8b2cc",
        rCore: (cIdx === 2 ? 1.45 : (isFullBody ? (0.85 + Math.random() * 0.52) : (0.68 + Math.random() * 0.72))),
        isCross: isKeySparkle,
        age: 0,
        maxAge: (isFullBody ? 138 : 124) + Math.floor(Math.random() * 18)
      });
    }

    // 外圈伴生细碎香槟玫瑰金仙女微尘（全身款仅分布在轮廓外围光环，绝不进入五官内部遮挡清晰度！）
    const dustCols = ["#ffe5ab", "#f8b2cc", "#fff6e8"];
    const dustCount = mobile ? 28 : 44;
    for (let d = 0; d < dustCount; d++) {
      const a = Math.random() * Math.PI * 2;
      const rr = isFullBody ? (rad * (1.02 + Math.random() * 0.26)) : (rad * (0.38 + Math.random() * 0.80));
      fwSparks.push({
        isPortrait: true,
        cx: x,
        cy: y,
        dx: Math.cos(a) * rr,
        dy: Math.sin(a) * rr,
        x: x,
        y: y,
        prevX: x,
        prevY: y,
        driftVx: (Math.random() - 0.5) * 0.9,
        driftVy: 0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        col: dustCols[d % dustCols.length],
        rCore: 0.48 + Math.random() * 0.36,
        isCross: false,
        age: 0,
        maxAge: 108 + Math.floor(Math.random() * 22)
      });
    }
  }

  // 琳娜贝儿小狐狸爪印：精致清晰粉金肉垫 + 4 个小趾垫
  function explodePawShell(x, y) {
    const mobile = skyW < 768;
    const unit = mobile ? 34 : 50;
    const vScale = unit * (1 - 0.958);
    const dens = mobile ? 0.75 : 0.95;
    const pts = ringPoints(0, 0.32, 0.62, 0.5, Math.round(22 * dens));
    [[-0.78, -0.3], [-0.28, -0.72], [0.28, -0.72], [0.78, -0.3]].forEach(function (c) {
      ringPoints(c[0], c[1], 0.22, 0.26, Math.round(8 * dens)).forEach(function (pt) { pts.push(pt); });
    });
    const tilt = (Math.random() - 0.5) * 0.45;
    const cT = Math.cos(tilt);
    const sT = Math.sin(tilt);
    const rotated = pts.map(function (p) {
      return [p[0] * cT - p[1] * sT, p[0] * sT + p[1] * cT];
    });
    pushShapeSparks(x, y, rotated, vScale, function (i) {
      return i % 3 === 0 ? "#fff4e4" : "#f8b4cd";
    }, { width: 1.5, maxAge: 86 });
  }

  function explodeDisneyShell(x, y, shellType, soundVariant) {
    const mobileScale = skyW < 768 ? 0.72 : 1.0;
    MUSIC.playFireworkBloom(soundVariant);

    const isLinaPose = (
      shellType === "pose_classic" ||
      shellType === "pose_magnifier" ||
      shellType === "pose_arms"
    );
    const isPinkShell = isLinaPose || shellType === "heart" || shellType === "paw";
    const flashColor = isPinkShell
      ? "248, 178, 204"
      : (shellType === "ring" ? "242, 206, 232" : "255, 226, 168");
    fwFlashes.push({
      x: x,
      y: y,
      r: (skyW < 768 ? 68 : 112) * (shellType === "pose_arms" ? 1.25 : 1.05),
      rgb: flashColor,
      alpha: isLinaPose ? 0.18 : 0.25
    });

    if (shellType === "pose_classic") {
      explodeLinaBellPoseShell(x, y, "classicOrchid", 1.0);
      return;
    }
    if (shellType === "pose_magnifier") {
      explodeLinaBellPoseShell(x, y, "magnifier", 1.0);
      return;
    }
    if (shellType === "pose_arms") {
      // 压轴全身礼帽百褶裙张开双手欢呼款：适中偏大气 (~154px)，既清晰展现全身裙摆又不碰下方蜡烛！
      explodeLinaBellPoseShell(x, y, "openArms", 1.48);
      return;
    }
    if (shellType === "paw") {
      explodePawShell(x, y);
      return;
    }

    if (shellType === "heart") {
      // 1) 蛋糕同色系樱花玫瑰金×香槟白爱心礼花
      const n = Math.round(38 * mobileScale);
      const tilt = (Math.random() - 0.5) * 0.22;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const scale = (skyW < 768 ? 0.125 : 0.185);
      for (let i = 0; i < n; i++) {
        const t = (Math.PI * 2 * i) / n;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const vx = (hx * cosT - hy * sinT) * scale;
        const vy = (hx * sinT + hy * cosT) * scale;
        fwSparks.push({
          x: x, y: y,
          vx: vx * (0.95 + Math.random() * 0.10),
          vy: vy * (0.95 + Math.random() * 0.10),
          drag: 0.958,
          gravity: 0.020,
          hist: [[x, y]],
          maxHist: 5,
          col: i % 3 === 0 ? "#fff4e4" : (i % 2 === 0 ? "#f8b2cc" : "#ffe2a4"),
          width: 1.55,
          strobe: (i % 2 === 0),
          age: 0,
          maxAge: 64 + Math.floor(Math.random() * 14)
        });
      }
    } else if (shellType === "ring") {
      // 2) 柔雾兰花粉×香槟暖金同心星环
      const innerN = Math.round(20 * mobileScale);
      const outerN = Math.round(32 * mobileScale);
      const spdScale = skyW < 768 ? 0.68 : 0.92;
      for (let i = 0; i < innerN; i++) {
        const a = (Math.PI * 2 * i) / innerN;
        const sp = (1.9 + Math.random() * 0.3) * spdScale;
        fwSparks.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          drag: 0.962, gravity: 0.024, hist: [[x, y]], maxHist: 4,
          col: "#ffe5ad", width: 1.45, strobe: false, age: 0, maxAge: 56 + Math.floor(Math.random() * 14)
        });
      }
      for (let j = 0; j < outerN; j++) {
        const a2 = (Math.PI * 2 * j) / outerN + 0.08;
        const sp2 = (3.4 + Math.random() * 0.45) * spdScale;
        fwSparks.push({
          x: x, y: y, vx: Math.cos(a2) * sp2, vy: Math.sin(a2) * sp2,
          drag: 0.958, gravity: 0.028, hist: [[x, y]], maxHist: 5,
          col: j % 2 === 0 ? "#eec6f8" : "#f8b2cc", width: 1.55, strobe: true,
          age: 0, maxAge: 66 + Math.floor(Math.random() * 16)
        });
      }
    } else if (shellType === "crown") {
      // 3) 蛋糕同色系香槟粉金星尘皇冠礼花
      const n = Math.round(54 * mobileScale);
      const cols = ["#ffe3a3", "#f8b4cd", "#fff5e6", "#eec6f8"];
      const spdScale = skyW < 768 ? 0.72 : 0.98;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const ringLayer = (i % 3 === 0) ? (1.4 + Math.random() * 1.2) : (2.7 + Math.random() * 1.8);
        const sp = ringLayer * spdScale;
        fwSparks.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          drag: 0.963, gravity: 0.032, hist: [[x, y]], maxHist: 6,
          col: cols[i % cols.length], width: 1.5, strobe: true,
          age: 0, maxAge: 74 + Math.floor(Math.random() * 20)
        });
      }
    } else {
      // 4) 经典香槟金锦冠垂柳烟花
      const n = Math.round(48 * mobileScale);
      const spdScale = skyW < 768 ? 0.72 : 0.96;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.14;
        const sp = (2.0 + Math.random() * 2.2) * spdScale;
        fwSparks.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          drag: 0.966, gravity: 0.036, hist: [[x, y]], maxHist: 6,
          col: i % 4 === 0 ? "#fff6e5" : (i % 2 === 0 ? "#ffe2a2" : "#f5be98"),
          width: 1.45, strobe: (i % 2 === 0),
          age: 0, maxAge: 78 + Math.floor(Math.random() * 20)
        });
      }
    }
  }

  // 吹灭蜡烛触发：顶部标题柔和退暗让位 + 三幕蛋糕同源粉金小狐狸烟花秀！
  function launchDisneyFireworksShow() {
    clearScheduledFireworks();
    elUniverseStage.classList.add("is-fireworks-playing");

    const cueSheet = [
      // 序幕（Wish Granted 显示期间）：仅绽放柔和香槟金柳衬托文字，不放造型烟花防遮挡
      [120,  0.34, 0.20, 0.25, "willow", 0],
      [340,  0.66, 0.80, 0.24, "ring",   1],
      // 第一幕（等 Wish Granted 横幅淡出后再升空绽放！）：左右两朵清晰无遮挡的小狐狸爪印 🐾
      [1620, 0.32, 0.26, 0.22, "paw",    0],
      [1820, 0.68, 0.74, 0.22, "paw",    1],
      // 第二幕：左中空「经典兰花款」& 右中空「金色放大镜款」
      [2700, 0.36, 0.28, 0.20, "pose_classic",   2],
      [3800, 0.64, 0.72, 0.20, "pose_magnifier", 1],
      // 第三幕（压轴）：远端左右金柳拱卫 + 正中央高清晰度「全身礼帽百褶裙张开双手欢呼款」！
      [5000, 0.32, 0.14, 0.27, "willow",    0],
      [5100, 0.68, 0.86, 0.27, "willow",    0],
      [5250, 0.50, 0.50, 0.175, "pose_arms", 2],
      [5900, 0.26, 0.18, 0.31, "paw",       1],
      [6000, 0.74, 0.82, 0.31, "paw",       1]
    ];
    cueSheet.forEach(function (c) {
      const tid = setTimeout(function () {
        launchFireworkShell(c[1], c[2], c[3], c[4], c[5]);
      }, c[0]);
      fireworkTimers.push(tid);
    });

    const restoreTid = setTimeout(function () {
      elUniverseStage.classList.remove("is-fireworks-playing");
    }, 9200);
    fireworkTimers.push(restoreTid);
  }

  let skyHadDynamic = false;
  function updateAndDrawSky(now) {
    if (now >= nextMeteorAt) {
      spawnMeteor();
      if (Math.random() < 0.18) {
        setTimeout(spawnMeteor, 260);
      }
      nextMeteorAt = now + 4200 + Math.random() * 4000;
    }

    const hasSkyFX =
      meteors.length > 0 ||
      fwRockets.length > 0 ||
      fwSparks.length > 0 ||
      fwFlashes.length > 0;

    if (!hasSkyFX) {
      if (skyHadDynamic) {
        skyCtx.clearRect(0, 0, skyW, skyH);
        skyCtx.drawImage(skyStaticBuf, 0, 0, skyW, skyH);
        skyHadDynamic = false;
      }
      return;
    }

    skyHadDynamic = true;
    skyCtx.clearRect(0, 0, skyW, skyH);
    skyCtx.drawImage(skyStaticBuf, 0, 0, skyW, skyH);

    // A. 绘制远景流星
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.age++;
      if (m.age >= m.maxAge) {
        meteors.splice(i, 1);
        continue;
      }
      const prog = m.age / m.maxAge;
      const alpha = Math.sin(prog * Math.PI) * 0.88;
      const spd = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / spd) * m.tailLen;
      const ty = m.y - (m.vy / spd) * m.tailLen;

      skyCtx.save();
      const grad = skyCtx.createLinearGradient(tx, ty, m.x, m.y);
      grad.addColorStop(0, "rgba(255, 244, 224, 0)");
      grad.addColorStop(0.65, "rgba(255, 236, 220, " + (alpha * 0.35).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(255, 252, 246, " + alpha.toFixed(3) + ")");

      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 1.6;
      skyCtx.lineCap = "round";
      skyCtx.beginPath();
      skyCtx.moveTo(tx, ty);
      skyCtx.lineTo(m.x, m.y);
      skyCtx.stroke();

      skyCtx.fillStyle = "rgba(255, 253, 248, " + alpha.toFixed(3) + ")";
      skyCtx.shadowColor = "#ffe8c8";
      skyCtx.shadowBlur = 8;
      skyCtx.beginPath();
      skyCtx.arc(m.x, m.y, 1.7, 0, Math.PI * 2);
      skyCtx.fill();
      skyCtx.restore();
    }

    // B. 绘制迪士尼烟花柔和夜空散射光晕 + 升空流光弹道 + 绽放流苏火花
    if (fwFlashes.length > 0 || fwRockets.length > 0 || fwSparks.length > 0) {
      skyCtx.save();
      skyCtx.globalCompositeOperation = "lighter";

      for (let f = fwFlashes.length - 1; f >= 0; f--) {
        const fl = fwFlashes[f];
        fl.alpha -= 0.014;
        fl.r += 2.2;
        if (fl.alpha <= 0) {
          fwFlashes.splice(f, 1);
          continue;
        }
        const fg = skyCtx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.r);
        fg.addColorStop(0, "rgba(" + fl.rgb + "," + fl.alpha.toFixed(3) + ")");
        fg.addColorStop(0.5, "rgba(" + fl.rgb + "," + (fl.alpha * 0.32).toFixed(3) + ")");
        fg.addColorStop(1, "rgba(" + fl.rgb + ",0)");
        skyCtx.fillStyle = fg;
        skyCtx.beginPath();
        skyCtx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        skyCtx.fill();
      }

      // 升空弧线金尾礼花弹
      skyCtx.lineCap = "round";
      for (let r = fwRockets.length - 1; r >= 0; r--) {
        const rk = fwRockets[r];
        rk.prog += rk.speed;
        const t = Math.min(1, rk.prog);
        const inv = 1 - t;
        rk.x = inv * inv * rk.sx + 2 * inv * t * rk.cx + t * t * rk.tx;
        rk.y = inv * inv * rk.sy + 2 * inv * t * rk.cy + t * t * rk.ty;
        rk.hist.push([rk.x, rk.y]);
        if (rk.hist.length > 8) rk.hist.shift();

        for (let k = 1; k < rk.hist.length; k++) {
          const u = k / (rk.hist.length - 1);
          skyCtx.strokeStyle = "rgba(255, 228, 162, " + (u * 0.85).toFixed(3) + ")";
          skyCtx.lineWidth = 0.8 + u * 1.8;
          skyCtx.beginPath();
          skyCtx.moveTo(rk.hist[k - 1][0], rk.hist[k - 1][1]);
          skyCtx.lineTo(rk.hist[k][0], rk.hist[k][1]);
          skyCtx.stroke();
        }
        skyCtx.fillStyle = "#fffdf2";
        skyCtx.beginPath();
        skyCtx.arc(rk.x, rk.y, 2.2, 0, Math.PI * 2);
        skyCtx.fill();

        if (rk.prog >= 1) {
          explodeDisneyShell(rk.tx, rk.ty, rk.shellType, rk.soundVariant);
          fwRockets.splice(r, 1);
        }
      }

      // 绽放垂柳长拖尾 + 琳娜贝儿 500 星核高定星光点阵造型烟花
      for (let s = fwSparks.length - 1; s >= 0; s--) {
        const sp = fwSparks[s];
        if (sp.isPortrait) {
          sp.age++;
          if (sp.age >= sp.maxAge) {
            fwSparks.splice(s, 1);
            continue;
          }
          sp.prevX = sp.x;
          sp.prevY = sp.y;

          let alpha = 1.0;
          if (sp.age <= 22) {
            // 阶段 1：礼花向外高速绽放成琳娜贝儿轮廓
            const u = sp.age / 22;
            const ease = 1 - Math.pow(1 - u, 3.2);
            sp.x = sp.cx + sp.dx * ease;
            sp.y = sp.cy + sp.dy * ease;
            alpha = 0.45 + 0.55 * u;
          } else if (sp.age <= 90) {
            // 阶段 2：如同上海迪士尼夜空无人机×烟花秀般清晰定格闪烁 1.1 秒！
            const holdT = sp.age - 22;
            sp.x = sp.cx + sp.dx;
            sp.y = sp.cy + sp.dy + holdT * 0.05;
            alpha = 0.80 + 0.20 * Math.sin(sp.age * 0.36 + sp.phase);
          } else {
            // 阶段 3：化作漫天仙女星尘缓缓飘落消散
            const dis = (sp.age - 90) / (sp.maxAge - 90);
            sp.x = sp.cx + sp.dx + sp.driftVx * dis * 16;
            sp.y = sp.cy + sp.dy + 3.4 + dis * dis * 28 + sp.driftVy * dis * 14;
            alpha = Math.pow(1 - dis, 1.35) * (0.72 + 0.28 * Math.sin(sp.age * 0.6 + sp.phase));
          }

          if (sp.age <= 18) {
            skyCtx.strokeStyle = sp.col;
            skyCtx.globalAlpha = alpha * 0.45;
            skyCtx.lineWidth = 1.2;
            skyCtx.beginPath();
            skyCtx.moveTo(sp.prevX, sp.prevY);
            skyCtx.lineTo(sp.x, sp.y);
            skyCtx.stroke();
          }

          // 蛋糕同质感星尘渲染：柔焦暖光晕 + 大小错落微粒星核 + 眼睛/耳尖处的十字四芒星(✦)闪烁！
          const rc = sp.rCore || 1.0;
          skyCtx.fillStyle = sp.col;
          skyCtx.globalAlpha = alpha * 0.24;
          skyCtx.beginPath();
          skyCtx.arc(sp.x, sp.y, rc * 2.6, 0, Math.PI * 2);
          skyCtx.fill();

          skyCtx.globalAlpha = Math.min(1, alpha * 0.92);
          if (sp.isCross) {
            const cr = rc * 2.6;
            skyCtx.beginPath();
            skyCtx.moveTo(sp.x, sp.y - cr);
            skyCtx.quadraticCurveTo(sp.x, sp.y, sp.x + cr, sp.y);
            skyCtx.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y + cr);
            skyCtx.quadraticCurveTo(sp.x, sp.y, sp.x - cr, sp.y);
            skyCtx.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y - cr);
            skyCtx.fill();
          } else {
            skyCtx.beginPath();
            skyCtx.arc(sp.x, sp.y, rc, 0, Math.PI * 2);
            skyCtx.fill();
          }

          if ((s + sp.age) % 3 === 0) {
            skyCtx.fillStyle = "#fffaf2";
            skyCtx.globalAlpha = Math.min(1, alpha * 0.82);
            skyCtx.fillRect(sp.x - 0.55, sp.y - 0.55, 1.1, 1.1);
          }
          continue;
        }

        sp.vx *= sp.drag;
        sp.vy = sp.vy * sp.drag + sp.gravity;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.age++;
        if (sp.age >= sp.maxAge) {
          fwSparks.splice(s, 1);
          continue;
        }
        sp.hist.push([sp.x, sp.y]);
        if (sp.hist.length > sp.maxHist) sp.hist.shift();

        const lifeRatio = 1 - sp.age / sp.maxAge;
        const alpha = Math.pow(lifeRatio, 1.25) * 0.88;

        if (sp.hist.length > 1) {
          skyCtx.strokeStyle = sp.col;
          skyCtx.globalAlpha = alpha * 0.72;
          skyCtx.lineWidth = sp.width * (0.45 + 0.55 * lifeRatio);
          skyCtx.beginPath();
          skyCtx.moveTo(sp.hist[0][0], sp.hist[0][1]);
          for (let hIdx = 1; hIdx < sp.hist.length; hIdx++) {
            skyCtx.lineTo(sp.hist[hIdx][0], sp.hist[hIdx][1]);
          }
          skyCtx.stroke();
        }

        // 末端迪士尼仙女尘闪烁碎钻高光
        const isGlittering = !sp.strobe || sp.age < sp.maxAge * 0.48 || ((sp.age + s) % 4 < 2);
        if (isGlittering) {
          skyCtx.globalAlpha = Math.min(1, alpha * 1.15);
          skyCtx.fillStyle = (sp.strobe && sp.age > sp.maxAge * 0.52) ? "#ffffff" : sp.col;
          skyCtx.beginPath();
          skyCtx.arc(sp.x, sp.y, sp.width * 0.85, 0, Math.PI * 2);
          skyCtx.fill();
        }
      }

      skyCtx.restore();
    }
  }

  initSkyStars();

  // ==================== 2. 注入 config.js 配置文案与信封交互 ====================
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  }

  function applyConfigTexts() {
    const name = CFG.recipientName || "Yin Ping";
    const ui = CFG.uiLabels || {};

    setText("env-top-hint", CFG.envelopeTopHint || "A LITTLE MAGIC, SEALED FOR YOU");
    setText("env-cover-script", CFG.envelopeCoverScript || "Happy Birthday · Yin Ping");
    setText("env-sub-from", CFG.senderName ? ("from " + CFG.senderName) : "");
    setText("env-bottom-hint", CFG.envelopeBottomHint || "OPEN YOUR LITTLE UNIVERSE");

    setText("letter-header", CFG.letterHeader || "BEST WISHES & STARDUST");
    setText("letter-title-prefix", CFG.letterTitle || "Happy Birthday,");
    setText("letter-recipient", name);
    setText("letter-date", CFG.envelopeDateText || "2026 · 12 · 09");
    setText("letter-from", "from " + (CFG.senderName || "a friend"));
    setText("enter-universe-btn", CFG.enterUniverseBtnText || "✦ 开启你的小宇宙");

    const linesBox = document.getElementById("letter-lines");
    if (linesBox) {
      linesBox.innerHTML = "";
      (CFG.letterLines || ["愿你新的一岁，所有愿望都被温柔点亮 ✨"]).forEach(function (line) {
        const p = document.createElement("p");
        p.textContent = line;
        linesBox.appendChild(p);
      });
    }

    setText("top-brand", CFG.topLeftBrand || ("✦ " + name.toUpperCase()));
    setText("top-tagline", CFG.topRightTagline || "A BIRTHDAY WRITTEN IN THE STARS");
    setText("hero-date", CFG.birthdayDateText || "DECEMBER 9, 2026");
    setText("hero-prefix", CFG.heroTitlePrefix || "Happy Birthday,");
    setText("hero-name", /[.!✨]$/.test(name) ? name : (name + "."));
    setText("hero-sub-en", CFG.heroSubtitleEn || "May your wishes find their stars.");
    setText("hero-sub-zh", CFG.heroSubtitleZh || "愿你每一步的光，都能走到想去的地方。");

    setText("btn-mode-tree", ui.treeBtn || "✦ 星愿树");
    setText("btn-mode-cake", ui.cakeBtn || "🎂 生日蛋糕");
    setText("btn-mode-galaxy", ui.galaxyBtn || "☄ 漫天星河");
    setText("btn-random-card", ui.randomBtn || "✦ 随机抽卡");
    setText("btn-reopen-letter", ui.reopenLetter || "✉ 重看信件");
    setText("btn-music-toggle", ui.musicOn || "♫ 音乐开启");
    setText("wish-btn-label", ui.wishPromptBtn || "🕯️ 闭眼许个愿 · 点此吹蜡烛");
    setText(
      "gesture-hint",
      isTouchDevice
        ? (ui.gestureHintMobile || "✦ 单指滑动旋转 · 双指张开化作星河 · 轻触卡片翻面")
        : (ui.gestureHintDesktop || "✦ 拖拽旋转 · 滚轮/双击切换星河 · 点击拍立得翻面")
    );

    document.title = "Happy Birthday, " + name + " ✨";
  }

  applyConfigTexts();

  let envelopeOpened = false;
  let universeStarted = false;

  function updateMusicButtonUI() {
    const ui = CFG.uiLabels || {};
    if (MUSIC.isPlaying) {
      elMusicToggle.textContent = ui.musicOn || "♫ 音乐开启";
      elMusicToggle.classList.add("is-playing");
    } else {
      elMusicToggle.textContent = ui.musicOff || "♫ 音乐暂停";
      elMusicToggle.classList.remove("is-playing");
    }
  }

  elWaxSealBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (envelopeOpened) return;
    envelopeOpened = true;
    elEnvelopeWrapper.classList.add("is-opened");
    setText("env-bottom-hint", "点击信纸按钮或空白处 · 步入你的星光宇宙 ✨");

    MUSIC.playSparkleChime();
    setTimeout(function () {
      MUSIC.start();
      updateMusicButtonUI();
    }, 260);

    const rect = elWaxSealBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
  });

  // 流光彗星螺旋画树开场状态机
  const introState = {
    active: false,
    startMs: 0,
    durationMs: 3300,
    prog: 1.25,           // 0..1 螺旋爬升画树，>=1.2 代表画树已完成
    starLit: true,
    ornamentAlpha: 1.0,
    cometTrail3D: []
  };

  function finishIntroImmediately() {
    introState.active = false;
    introState.prog = 1.25;
    introState.starLit = true;
    introState.ornamentAlpha = 1.0;
    introState.cometTrail3D = [];
    elUniverseStage.classList.remove("is-intro-playing");
  }

  function startSpiralTreeIntro() {
    currentMode = "tree";
    lastSculptedMode = "tree";
    targetCamDist = 5.45;
    camDist = 5.45;
    yaw = 0.0;
    velYaw = 0.0;
    pitch = 0.22;
    velPitch = 0.0;
    smoothCenterX = (viewW >= 900) ? viewW * 0.705 : viewW * 0.50;
    smoothCenterY = (viewW >= 900) ? viewH * 0.508 : viewH * 0.468;

    applyTargetsForMode("tree", true);
    dockBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-mode") === "tree");
    });

    introState.active = true;
    introState.startMs = performance.now();
    introState.prog = 0.0;
    introState.starLit = false;
    introState.ornamentAlpha = 0.0;
    introState.cometTrail3D = [];

    treeStarItem.alpha = 0.0;
    treeStarItem.targetAlpha = 0.0;
    treeStarItem.scaleMult = 0.2;
    treeStarItem.targetScaleMult = 0.2;

    elUniverseStage.classList.add("is-intro-playing");

    // 开场静谧黑夜第 0.65 秒划过一颗流星，复刻参考视频意境！
    setTimeout(spawnMeteor, 650);
  }

  function enterUniverse() {
    if (!envelopeOpened) return;
    elEnvelopeStage.classList.add("is-leaving");
    elUniverseStage.classList.remove("is-hidden");
    if (!universeStarted) {
      universeStarted = true;
      startSpiralTreeIntro();
    }
  }

  elEnterBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    MUSIC.playSparkleChime();
    enterUniverse();
  });

  elEnvelopeStage.addEventListener("click", function (e) {
    if (envelopeOpened && e.target === elEnvelopeStage) {
      enterUniverse();
    }
  });

  elReopenLetter.addEventListener("click", function () {
    closeCardModal();
    clearScheduledFireworks();
    stopMicStream();
    resetCandlesToLit();
    if (elCakeWishWrap) elCakeWishWrap.classList.add("is-hidden");
    elUniverseStage.classList.remove("is-cake-mode");

    MUSIC.stop();
    updateMusicButtonUI();

    envelopeOpened = false;
    universeStarted = false;

    // 瞬间无动画复位火漆印章与封口折页，使信封如同刚刷新网页般以完整密封姿态浮现
    elEnvelopeWrapper.classList.add("is-resetting");
    elEnvelopeWrapper.classList.remove("is-opened");
    void elEnvelopeWrapper.offsetWidth;
    elEnvelopeWrapper.classList.remove("is-resetting");

    setText("env-bottom-hint", CFG.envelopeBottomHint || "OPEN YOUR LITTLE UNIVERSE");

    // 预清空底层宇宙为黑夜待机态，确保再次点开火漆步入宇宙时重新播放螺旋流光画树！
    introState.active = false;
    introState.prog = 0.0;
    introState.starLit = false;
    introState.ornamentAlpha = 0.0;
    introState.cometTrail3D = [];
    treeStarItem.alpha = 0.0;
    treeStarItem.targetAlpha = 0.0;
    elUniverseStage.classList.add("is-intro-playing");
    elUniverseStage.classList.add("is-hidden");

    elEnvelopeStage.classList.remove("is-leaving");
  });

  elMusicToggle.addEventListener("click", function () {
    MUSIC.toggle();
    updateMusicButtonUI();
  });

  // ==================== 3. 拍立得 3D 翻面弹窗 ====================
  const cardsData = (CFG.cards && CFG.cards.length > 0) ? CFG.cards : [
    { theme: "linabell", caption: "Detective of Joy 🌸", backText: "Happy Birthday!" },
    { theme: "twinkle", caption: "Twinkle Twinkle ⭐", backText: "Make a wish!" },
    { theme: "haaland", caption: "Haaland #9 ⚽", backText: "Hat-trick wishes!" },
    { theme: "olise", caption: "Olise #17 ⚽", backText: "World-class birthday!" }
  ];

  const elModal = document.getElementById("polaroid-modal");
  const elModalBackdrop = document.getElementById("modal-backdrop");
  const elModalCardTrigger = document.getElementById("modal-card-trigger");
  const elModalCardInner = document.getElementById("modal-card-inner");
  const elModalPhotoImg = document.getElementById("modal-photo-img");
  const elModalCaption = document.getElementById("modal-front-caption");
  const elModalBackContainer = document.getElementById("modal-back-container");
  const elModalPrev = document.getElementById("modal-prev");
  const elModalNext = document.getElementById("modal-next");

  let activeCardIndex = 0;
  let modalLoadSeq = 0;

  // 自动兼容 .PNG / .png / .jpg / .JPG / .webp 等不同大小写后缀，并缓存成功解析的真实地址
  function buildImageCandidates(rawPath) {
    if (!rawPath || !rawPath.trim()) return [];
    const clean = rawPath.trim().split("?")[0];
    const base = clean.replace(/\.[^.\/\\]+$/, "");
    const ver = CFG.photoVersion ? ("?v=" + encodeURIComponent(CFG.photoVersion)) : "";
    const candidates = [clean + ver];
    [".PNG", ".png", ".jpg", ".JPG", ".jpeg", ".JPEG", ".webp"].forEach(function (ext) {
      const cand = base + ext + ver;
      if (candidates.indexOf(cand) === -1) candidates.push(cand);
    });
    return candidates;
  }

  function setImgWithFallback(imgEl, rawPath, fallbackUrl, cardObj, onReady) {
    if (cardObj && cardObj._resolvedSrc) {
      imgEl.onload = onReady || null;
      imgEl.onerror = null;
      imgEl.src = cardObj._resolvedSrc;
      if (imgEl.complete && onReady) onReady();
      return;
    }
    const candidates = buildImageCandidates(rawPath);
    if (candidates.length === 0) {
      if (cardObj) cardObj._resolvedSrc = fallbackUrl;
      imgEl.onload = onReady || null;
      imgEl.onerror = null;
      imgEl.src = fallbackUrl;
      if (imgEl.complete && onReady) onReady();
      return;
    }
    let step = 0;
    imgEl.onload = function () {
      if (cardObj) cardObj._resolvedSrc = imgEl.src;
      if (onReady) onReady();
    };
    imgEl.onerror = function () {
      step++;
      if (step < candidates.length) {
        imgEl.src = candidates[step];
      } else {
        imgEl.onerror = null;
        if (cardObj) cardObj._resolvedSrc = fallbackUrl;
        imgEl.src = fallbackUrl;
      }
    };
    imgEl.src = candidates[0];
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      if (cardObj) cardObj._resolvedSrc = imgEl.src;
      if (onReady) onReady();
    }
  }

  // 预热单张卡片图片（含 hideOnTree 的球衣与小人专属卡），点开时零等待、不闪旧图
  function preloadCardImage(idx) {
    const safeIdx = (idx + cardsData.length) % cardsData.length;
    const card = cardsData[safeIdx];
    if (!card || card._preloading || card._resolvedSrc) return;
    card._preloading = true;
    const probe = new Image();
    const fallbackUrl = ART.getPlaceholderPhotoUrl(card.theme || "memory", safeIdx);
    setImgWithFallback(probe, card.image, fallbackUrl, card, function () {
      card._preloadedImg = probe;
    });
  }

  function populateModalCard(idx) {
    activeCardIndex = (idx + cardsData.length) % cardsData.length;
    const card = cardsData[activeCardIndex];
    const fallbackUrl = ART.getPlaceholderPhotoUrl(card.theme || "memory", activeCardIndex);
    const seq = ++modalLoadSeq;

    // 立即清空上一张残留位图，杜绝先闪旧拍立得再刷新的现象（同时禁用翻转过渡避免背面闪现）
    elModalCardInner.style.transition = "none";
    elModalCardInner.classList.remove("is-flipped");
    void elModalCardInner.offsetWidth;
    elModalCardInner.style.transition = "";

    elModalCaption.textContent = card.caption || "2026 · Special Memory";
    elModalBackContainer.innerHTML = ART.buildPolaroidBackHtml(card);

    elModalPhotoImg.style.opacity = "0";
    elModalPhotoImg.removeAttribute("src");

    setImgWithFallback(elModalPhotoImg, card.image, fallbackUrl, card, function () {
      if (seq === modalLoadSeq) {
        elModalPhotoImg.style.opacity = "1";
      }
    });

    // 顺手预热左右相邻卡片，切换上下张也瞬间显示
    preloadCardImage(activeCardIndex + 1);
    preloadCardImage(activeCardIndex - 1);
  }

  function openCardModal(idx) {
    populateModalCard(idx);
    elModal.classList.remove("is-hidden");
    MUSIC.playSparkleChime();
  }

  function closeCardModal() {
    elModal.classList.add("is-hidden");
    elModalCardInner.classList.remove("is-flipped");
  }

  elModalCardTrigger.addEventListener("click", function (e) {
    e.stopPropagation();
    elModalCardInner.classList.toggle("is-flipped");
    MUSIC.playSparkleChime();
  });

  elModalBackdrop.addEventListener("click", closeCardModal);
  elModalPrev.addEventListener("click", function (e) {
    e.stopPropagation();
    populateModalCard(activeCardIndex - 1);
  });
  elModalNext.addEventListener("click", function (e) {
    e.stopPropagation();
    populateModalCard(activeCardIndex + 1);
  });

  window.addEventListener("keydown", function (e) {
    if (elModal.classList.contains("is-hidden")) return;
    if (e.key === "Escape") closeCardModal();
    else if (e.key === "ArrowLeft") populateModalCard(activeCardIndex - 1);
    else if (e.key === "ArrowRight") populateModalCard(activeCardIndex + 1);
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      elModalCardInner.classList.toggle("is-flipped");
    }
  });

  elRandomCardBtn.addEventListener("click", function () {
    openCardModal(Math.floor(Math.random() * cardsData.length));
  });

  function findCardIndex(cardId, themeName) {
    if (cardId) {
      for (let i = 0; i < cardsData.length; i++) {
        if (cardsData[i].id === cardId) return i;
      }
    }
    for (let i = 0; i < cardsData.length; i++) {
      if (cardsData[i].theme === themeName) return i;
    }
    return Math.floor(Math.random() * cardsData.length);
  }

  // ==================== 4. 樱花粉星尘拖尾 + Haaland #9 / Olise #17 双专属进球庆典特效引擎 ====================
  const trailCanvas = document.getElementById("trail-canvas");
  const trailCtx = trailCanvas.getContext("2d");
  const elWhisperLayer = document.getElementById("whisper-layer");
  const elGoalBanner = document.getElementById("goal-banner");
  const trailParticles = [];
  const shockwaves = [];
  let goalBannerTimer = null;
  let chibiCardTimer = null;
  let giftWhisperCursor = 0;

  const DEFAULT_WHISPERS = {
    charm1: "汪汪！捕捉今日份闪亮好运 ⭐",
    charm2: "咔嚓 📸 定格今日份寿星高光！",
    charm3: "裹紧小星毯，烦恼统统退散 ✨",
    charm4: "嘎嘎欢呼！新的一岁冲鸭 🐤⭐",
    charm5: "寄出一张装满星光的生日贺卡 ✉️",
    charm6: "今日份草莓：100% 莓烦恼 🍓✨",
    linabell1: "小侦探发现：今天的主角在这里 🌸🎉",
    linabell2: "放大镜认证：新岁快乐与好运翻倍 🔍✨",
    topStar: "闭上眼许个愿吧，星星都听见啦 🌟",
    zen9: "🧘 冥想完毕，送你一记生日帽子戏法 ⚽",
    cool17: "🤫 保持淡定，新岁高光才刚开始 ⚽",
    scarfCity: "举起蓝围巾，全场为寿星欢呼 📣",
    scarfBayern: "挥起红围巾：今天你就是主场 🔴⚪",
    ticket: "🎟️ 生日专场已检票，今日全场 MVP 是你！",
    gifts: [
      "拆开一份新岁暴富与开心 🎁✨",
      "好运正在派送中，请寿星签收 🎀",
      "愿你永远被鲜花、好运与热爱包围 🌷",
      "心想事成 Buff 已叠满 🎂🎉",
      "今日限定魔法：所有愿望即刻兑现 🪄✨"
    ]
  };

  function getCharmWhisperText(key) {
    const cw = CFG.charmWhispers || {};
    if (key === "gift") {
      const list = (Array.isArray(cw.gifts) && cw.gifts.length > 0) ? cw.gifts : DEFAULT_WHISPERS.gifts;
      const msg = list[giftWhisperCursor % list.length];
      giftWhisperCursor++;
      return msg;
    }
    return (cw[key] && String(cw[key]).trim()) ? cw[key] : (DEFAULT_WHISPERS[key] || "愿你今天闪闪发光 ✨");
  }

  function spawnCharmWhisper(x, y, text, style) {
    if (!elWhisperLayer || !text) return;
    while (elWhisperLayer.children.length >= 3) {
      elWhisperLayer.removeChild(elWhisperLayer.firstChild);
    }
    const pill = document.createElement("div");
    pill.className = "charm-whisper is-" + (style || "twinkle");
    pill.textContent = text;
    const safePad = Math.min(132, viewW * 0.36);
    const sx = clamp(x, safePad, viewW - safePad);
    const sy = clamp(y, 76, viewH - 88);
    pill.style.left = sx.toFixed(1) + "px";
    pill.style.top = sy.toFixed(1) + "px";
    elWhisperLayer.appendChild(pill);
    setTimeout(function () {
      if (pill.parentNode) pill.parentNode.removeChild(pill);
    }, 1620);
  }

  // 玩偶与礼盒专属轻火花（星星人=璀璨金星芒；琳娜贝儿=樱花粉爱心与花瓣；礼盒=粉金礼花彩带；
  // 曼城=天蓝白星芒；拜仁=正红白星芒；球票=香槟金彩纸）
  const TEAM_SPARK_PALETTES = {
    city:   { ring: "#9fd2ff", cols: ["#6cabdd", "#b8dcff", "#ffffff", "#dff0ff", "#1c3f6e"] },
    bayern: { ring: "#ff8a9c", cols: ["#dc052d", "#ff5a75", "#ffffff", "#ffd2d9", "#f2c86b"] },
    ticket: { ring: "#ffe2a0", cols: ["#f4d27a", "#fff3cf", "#ffffff", "#e8b45a", "#ffd9a0"] }
  };

  function spawnCharmSparks(x, y, style) {
    if (TEAM_SPARK_PALETTES[style]) {
      const pal = TEAM_SPARK_PALETTES[style];
      shockwaves.push({ x: x, y: y, r: 8, maxR: 60, color: pal.ring, alpha: 0.7 });
      for (let i = 0; i < 30; i++) {
        const ang = (Math.PI * 2 * i) / 30 + Math.random() * 0.26;
        const spd = 1.6 + Math.random() * 4.2;
        const kind = style === "ticket"
          ? (i % 3 === 0 ? "ribbon" : (i % 3 === 1 ? "gold5star" : "dot"))
          : (i % 4 === 0 ? "gold5star" : (i % 2 === 0 ? "star" : "dot"));
        trailParticles.push({
          kind: kind,
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.15,
          gravity: style === "ticket" ? 0.05 : 0.028,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          size: kind === "gold5star" ? (6.0 + Math.random() * 2.6) : (kind === "ribbon" ? (5.0 + Math.random() * 3.0) : (2.6 + Math.random() * 3.0)),
          color: pal.cols[i % pal.cols.length],
          alpha: 1.0,
          decay: 0.015 + Math.random() * 0.010
        });
      }
      return;
    }
    if (style === "linabell") {
      shockwaves.push({ x: x, y: y, r: 8, maxR: 58, color: "#ffa2c8", alpha: 0.68 });
      const cols = ["#ff85b3", "#ffb3cf", "#e59ef0", "#fff0f6", "#ffd996"];
      for (let i = 0; i < 28; i++) {
        const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.28;
        const spd = 1.4 + Math.random() * 3.8;
        const kind = i % 3 === 0 ? "heart" : (i % 3 === 1 ? "petal" : "star");
        trailParticles.push({
          kind: kind,
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.35,
          gravity: 0.032,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          size: kind === "heart" ? (5.2 + Math.random() * 3.0) : (3.2 + Math.random() * 2.8),
          color: cols[i % cols.length],
          alpha: 1.0,
          decay: 0.015 + Math.random() * 0.010
        });
      }
    } else if (style === "gift") {
      shockwaves.push({ x: x, y: y, r: 8, maxR: 64, color: "#ffd896", alpha: 0.72 });
      const cols = ["#f794b8", "#ffd87d", "#ffffff", "#f2b5e8", "#ff7a9e"];
      for (let i = 0; i < 34; i++) {
        const upwardAng = -Math.PI * (0.12 + 0.76 * Math.random());
        const ang = (i % 3 === 0) ? (Math.random() * Math.PI * 2) : upwardAng;
        const spd = 2.0 + Math.random() * 4.8;
        const kind = i % 3 === 0 ? "ribbon" : (i % 3 === 1 ? "star" : "heart");
        trailParticles.push({
          kind: kind,
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.9,
          gravity: 0.055,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          size: kind === "ribbon" ? (5.0 + Math.random() * 3.2) : (3.6 + Math.random() * 2.6),
          color: cols[i % cols.length],
          alpha: 1.0,
          decay: 0.014 + Math.random() * 0.010
        });
      }
    } else {
      shockwaves.push({ x: x, y: y, r: 8, maxR: 56, color: "#ffe596", alpha: 0.68 });
      const cols = ["#ffe07d", "#fff5ce", "#ffbe82", "#ffffff", "#ffd2e6"];
      for (let i = 0; i < 28; i++) {
        const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.26;
        const spd = 1.6 + Math.random() * 4.2;
        const kind = i % 4 === 0 ? "gold5star" : (i % 2 === 0 ? "star" : "dot");
        trailParticles.push({
          kind: kind,
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.15,
          gravity: 0.026,
          size: kind === "gold5star" ? (6.4 + Math.random() * 2.6) : (2.6 + Math.random() * 3.0),
          color: cols[i % cols.length],
          alpha: 1.0,
          decay: 0.016 + Math.random() * 0.010
        });
      }
    }
  }

  function showGoalBanner(text, cls, durationMs) {
    if (!elGoalBanner) return;
    elGoalBanner.textContent = text;
    elGoalBanner.className = "goal-banner " + cls;
    clearTimeout(goalBannerTimer);
    goalBannerTimer = setTimeout(function () {
      elGoalBanner.classList.add("is-hidden");
    }, durationMs || 2400);
  }

  // Haaland #9（曼城天蓝三连冲击波+帽子戏法足球星雨）vs Olise #17（拜仁红金丝带雨+五冠金星升空）
  function triggerJerseyCelebration(player, originX, originY, cardTheme, cardId) {
    const cx = originX || (viewW * 0.5);
    const cy = originY || (viewH * 0.45);
    MUSIC.playGoalCelebration(player);

    if (player === "haaland") {
      showGoalBanner("⚡ GOAL! · HAALAND #9 ⚽⚽⚽", "is-haaland");
      // 三道曼城天蓝×冰白扩散能量冲击波 + 三连发帽子戏法足球与冰蓝星芒！
      [0, 170, 340].forEach(function (delayMs, waveIdx) {
        setTimeout(function () {
          shockwaves.push({
            x: cx,
            y: cy,
            r: 12,
            maxR: Math.max(viewW, viewH) * (0.34 + waveIdx * 0.1),
            color: waveIdx % 2 === 0 ? "#7cc0f7" : "#ffffff",
            alpha: 0.95
          });
          const burstCols = ["#6cabdd", "#a8d8ff", "#ffffff", "#ffe494"];
          for (let i = 0; i < 34; i++) {
            const ang = (Math.PI * 2 * i) / 34 + Math.random() * 0.25;
            const spd = 2.6 + Math.random() * 6.8;
            trailParticles.push({
              kind: i % 6 === 0 ? "ball" : (i % 2 === 0 ? "star" : "dot"),
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 1.2,
              gravity: 0.06,
              size: i % 6 === 0 ? 10 : (2.6 + Math.random() * 3.4),
              color: burstCols[i % burstCols.length],
              alpha: 1,
              decay: 0.013 + Math.random() * 0.009
            });
          }
        }, delayMs);
      });
    } else {
      showGoalBanner("🤫 WORLD CLASS · OLISE #17 ★★★★★", "is-olise");
      // 拜仁经典五颗大金星优雅弧线升空
      for (let s = 0; s < 5; s++) {
        const sx = viewW * 0.5 + (s - 2) * Math.min(56, viewW * 0.11);
        trailParticles.push({
          kind: "gold5star",
          x: sx,
          y: cy + Math.abs(s - 2) * 14,
          vx: (s - 2) * 0.35,
          vy: -2.4 - (2 - Math.abs(s - 2)) * 0.35,
          gravity: 0.015,
          size: 14,
          color: "#ffd970",
          alpha: 1.0,
          decay: 0.010
        });
      }
      // 漫天优雅飘落的拜仁正红 + 香槟金 + 纯白立体翻滚庆典彩带雨
      const ribCols = ["#dc052d", "#f5d487", "#ffffff", "#b80424", "#ffe7a8"];
      for (let i = 0; i < 85; i++) {
        trailParticles.push({
          kind: "ribbon",
          x: Math.random() * viewW,
          y: -20 - Math.random() * viewH * 0.35,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 2.2 + Math.random() * 3.6,
          gravity: 0.025,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.18,
          size: 5.5 + Math.random() * 4.5,
          color: ribCols[i % ribCols.length],
          alpha: 1.0,
          decay: 0.008 + Math.random() * 0.006
        });
      }
    }

    const targetIdx = findCardIndex(cardId, cardTheme);
    preloadCardImage(targetIdx);
    setTimeout(function () {
      openCardModal(targetIdx);
    }, 520);
  }

  function spawnTrailPoint(x, y, vx, vy) {
    if (trailParticles.length > 220) return;
    const colors = ["#ffd9ec", "#f7a4c5", "#ffe49e", "#f2bae8", "#ffffff"];
    for (let i = 0; i < 2; i++) {
      trailParticles.push({
        kind: Math.random() < 0.3 ? "star" : "dot",
        x: x + (Math.random() - 0.5) * 9,
        y: y + (Math.random() - 0.5) * 9,
        vx: (vx || 0) * 0.1 + (Math.random() - 0.5) * 1.0,
        vy: (vy || 0) * 0.1 + (Math.random() - 0.5) * 1.0 - 0.3,
        gravity: 0.012,
        size: Math.random() * 3.0 + 1.4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.92,
        decay: 0.022 + Math.random() * 0.015
      });
    }
  }

  function spawnBurst(x, y, count) {
    const colors = ["#ffdbe9", "#f59ec0", "#ffe28a", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 1.5 + Math.random() * 4.5;
      trailParticles.push({
        kind: i % 2 === 0 ? "star" : "dot",
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity: 0.015,
        size: Math.random() * 3.8 + 1.8,
        color: colors[i % colors.length],
        alpha: 1,
        decay: 0.018 + Math.random() * 0.012
      });
    }
  }

  function drawFiveStar(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHeart(ctx, r) {
    ctx.beginPath();
    const topY = -r * 0.35;
    ctx.moveTo(0, r * 0.88);
    ctx.bezierCurveTo(-r * 1.18, r * 0.18, -r * 1.08, -r * 0.88, 0, topY);
    ctx.bezierCurveTo(r * 1.08, -r * 0.88, r * 1.18, r * 0.18, 0, r * 0.88);
    ctx.closePath();
    ctx.fill();
  }

  function updateAndDrawTrail(cosY, sinY, cosP, sinP, focal) {
    trailCtx.clearRect(0, 0, viewW, viewH);

    // 绘制开场螺旋画树流光彗星长尾与璀璨星芒头
    if (introState.cometTrail3D.length > 1 && focal) {
      const pts2D = [];
      for (let k = 0; k < introState.cometTrail3D.length; k++) {
        const pt = introState.cometTrail3D[k];
        const rot = rotate3D(pt[0], pt[1], pt[2], cosY, sinY, cosP, sinP);
        const depth = camDist - rot[2];
        if (depth > 0.4) {
          const sc = focal / depth;
          pts2D.push([smoothCenterX + rot[0] * sc, smoothCenterY - rot[1] * sc]);
        }
      }
      if (pts2D.length > 1) {
        trailCtx.save();
        trailCtx.lineCap = "round";
        trailCtx.lineJoin = "round";
        for (let k = 1; k < pts2D.length; k++) {
          const u = k / (pts2D.length - 1);
          const a = Math.pow(u, 1.65) * 0.92;
          trailCtx.strokeStyle = u > 0.72
            ? ("rgba(255, 248, 224, " + a.toFixed(3) + ")")
            : ("rgba(255, 214, 152, " + (a * 0.82).toFixed(3) + ")");
          trailCtx.shadowColor = u > 0.6 ? "#ffe7a8" : "#f7a8c8";
          trailCtx.shadowBlur = 14 * u;
          trailCtx.lineWidth = 1.0 + 4.8 * Math.pow(u, 1.5);
          trailCtx.beginPath();
          trailCtx.moveTo(pts2D[k - 1][0], pts2D[k - 1][1]);
          trailCtx.lineTo(pts2D[k][0], pts2D[k][1]);
          trailCtx.stroke();
        }
        // 彗星最前端十字金白星核（到达树顶绽放前持续闪耀）
        if (!introState.starLit) {
          const head = pts2D[pts2D.length - 1];
          trailCtx.translate(head[0], head[1]);
          trailCtx.fillStyle = "#fffdf6";
          trailCtx.shadowColor = "#ffd984";
          trailCtx.shadowBlur = 24;
          const hr = 13.5;
          trailCtx.beginPath();
          trailCtx.moveTo(0, -hr);
          trailCtx.quadraticCurveTo(0, 0, hr, 0);
          trailCtx.quadraticCurveTo(0, 0, 0, hr);
          trailCtx.quadraticCurveTo(0, 0, -hr, 0);
          trailCtx.quadraticCurveTo(0, 0, 0, -hr);
          trailCtx.fill();
        }
        trailCtx.restore();
      }
    }

    // 绘制扩散能量光环 (Haaland 专属冲击波 / 树顶星绽放光环)
    for (let s = shockwaves.length - 1; s >= 0; s--) {
      const sw = shockwaves[s];
      sw.r += (sw.maxR - sw.r) * 0.11 + 4.5;
      sw.alpha -= 0.026;
      if (sw.alpha <= 0) {
        shockwaves.splice(s, 1);
        continue;
      }
      trailCtx.save();
      trailCtx.globalAlpha = sw.alpha;
      trailCtx.strokeStyle = sw.color;
      trailCtx.shadowColor = sw.color;
      trailCtx.shadowBlur = 18;
      trailCtx.lineWidth = 3.2 * sw.alpha + 1;
      trailCtx.beginPath();
      trailCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      trailCtx.stroke();
      trailCtx.restore();
    }

    if (trailParticles.length === 0) return;

    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += (p.gravity !== undefined ? p.gravity : 0.012);
      if (p.swayPhase !== undefined) {
        p.swayPhase += 0.068;
        p.x += Math.sin(p.swayPhase) * 0.45;
      }
      if (p.growRate) p.size += p.growRate;
      if (p.rot !== undefined) p.rot += p.vRot || 0;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        trailParticles.splice(i, 1);
        continue;
      }

      trailCtx.save();
      trailCtx.globalAlpha = Math.min(1, p.alpha);
      trailCtx.fillStyle = p.color;
      trailCtx.shadowColor = p.color;
      trailCtx.shadowBlur = p.kind === "smoke" ? 0 : 9;
      trailCtx.translate(p.x, p.y);

      if (p.kind === "smoke") {
        const sg = trailCtx.createRadialGradient(0, 0, 0.5, 0, 0, p.size);
        sg.addColorStop(0, "rgba(252, 238, 244, 0.62)");
        sg.addColorStop(0.55, "rgba(232, 212, 226, 0.24)");
        sg.addColorStop(1, "rgba(232, 212, 226, 0)");
        trailCtx.fillStyle = sg;
        trailCtx.beginPath();
        trailCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        trailCtx.fill();
      } else if (p.kind === "star") {
        const r = p.size * 1.9;
        trailCtx.beginPath();
        trailCtx.moveTo(0, -r);
        trailCtx.quadraticCurveTo(0, 0, r, 0);
        trailCtx.quadraticCurveTo(0, 0, 0, r);
        trailCtx.quadraticCurveTo(0, 0, -r, 0);
        trailCtx.quadraticCurveTo(0, 0, 0, -r);
        trailCtx.fill();
      } else if (p.kind === "gold5star") {
        trailCtx.shadowBlur = 16;
        drawFiveStar(trailCtx, p.size);
      } else if (p.kind === "heart") {
        trailCtx.rotate((p.rot || 0) * 0.18);
        trailCtx.shadowBlur = 12;
        drawHeart(trailCtx, p.size);
      } else if (p.kind === "petal") {
        trailCtx.rotate(p.rot || 0);
        trailCtx.shadowBlur = 8;
        trailCtx.beginPath();
        trailCtx.ellipse(0, 0, p.size * 1.25, p.size * 0.68, 0, 0, Math.PI * 2);
        trailCtx.fill();
      } else if (p.kind === "ball") {
        trailCtx.font = (p.size * 1.7) + "px sans-serif";
        trailCtx.textAlign = "center";
        trailCtx.textBaseline = "middle";
        trailCtx.fillText("⚽", 0, 0);
      } else if (p.kind === "ribbon") {
        trailCtx.rotate(p.rot || 0);
        trailCtx.shadowBlur = 4;
        const w = p.size * 1.6;
        const h = p.size * 0.65 * Math.cos((p.rot || 0) * 2);
        trailCtx.fillRect(-w * 0.5, -h * 0.5, w, Math.max(2, Math.abs(h)));
      } else {
        trailCtx.beginPath();
        trailCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        trailCtx.fill();
      }
      trailCtx.restore();
    }
  }

  // ==================== 5. 12,000 颗 HDR 流光星尘三形态几何引擎 ====================
  const pCanvas = document.getElementById("particle-canvas");
  const bbLayer = document.getElementById("billboard-layer");

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const PARTICLE_COUNT = (window.innerWidth < 768) ? 8000 : 12400;

  const curPos = new Float32Array(PARTICLE_COUNT * 3);
  const tgtPos = new Float32Array(PARTICLE_COUNT * 3);
  const treePos = new Float32Array(PARTICLE_COUNT * 3);
  const cakePos = new Float32Array(PARTICLE_COUNT * 3);
  const galaxyPos = new Float32Array(PARTICLE_COUNT * 3);

  const pColors = new Float32Array(PARTICLE_COUNT * 3);
  const pSizes = new Float32Array(PARTICLE_COUNT);
  const pPhases = new Float32Array(PARTICLE_COUNT);
  const pBrightness = new Float32Array(PARTICLE_COUNT);
  const pReveal = new Float32Array(PARTICLE_COUNT);
  const pIsFloor = new Uint8Array(PARTICLE_COUNT);

  // 高斯近似随机（让螺旋光带与同心星环拥有定稿图同款浓郁中心高亮 + 边缘柔焦散逸感！）
  function gaussRand() {
    return ((Math.random() + Math.random() + Math.random()) / 1.5) - 1.0;
  }

  function buildFormations() {
    const ribbonEnd = Math.floor(PARTICLE_COUNT * 0.30); // 30%: 高亮奶油金螺旋主丝带
    const bodyEnd   = Math.floor(PARTICLE_COUNT * 0.68); // 38%: 浓郁樱花粉&玫瑰金树身/蛋糕体
    // 剩余 32%: 底部 4 道同心土星光环

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      pPhases[i] = Math.random() * Math.PI * 2;

      // ---------- A. 🎄 星愿树形态 (1:1 对齐定稿图流光螺旋丝带 + 同心四环) ----------
      if (i < ribbonEnd) {
        pIsFloor[i] = 0;
        const u = i / ribbonEnd; // 0 (底) -> 1 (顶)
        const h = -1.58 + u * 3.06; // y: -1.58 .. +1.48
        const baseConeR = (1.0 - Math.pow(u, 0.90)) * 1.46 + 0.03;

        // 主螺旋丝带 (3.3 圈流光蜿蜒而下) + 一条纤细粉色伴随副丝带
        const isMainStream = (i % 5 !== 0);
        const angle = -u * Math.PI * 6.8 + (isMainStream ? 0 : Math.PI) + gaussRand() * 0.16;
        const radSpread = baseConeR * (1.0 + gaussRand() * 0.065);

        treePos[i3] = Math.cos(angle) * radSpread;
        treePos[i3 + 1] = h + gaussRand() * 0.045;
        treePos[i3 + 2] = Math.sin(angle) * radSpread;

        // 螺旋光带采用高亮度暖奶油香槟金
        if (isMainStream) {
          pColors[i3] = 1.00; pColors[i3 + 1] = 0.89; pColors[i3 + 2] = 0.68;
          pBrightness[i] = 1.25;
        } else {
          pColors[i3] = 0.99; pColors[i3 + 1] = 0.72; pColors[i3 + 2] = 0.82;
          pBrightness[i] = 1.05;
        }
        pSizes[i] = (Math.random() < 0.16) ? (12.0 + Math.random() * 11.0) : (5.2 + Math.random() * 4.8);
        pReveal[i] = clamp(0.12 + u * 0.85 + (isMainStream ? 0.0 : 0.022), 0.12, 0.98);

      } else if (i < bodyEnd) {
        pIsFloor[i] = 0;
        const u = (i - ribbonEnd) / (bodyEnd - ribbonEnd);
        // 下半部更丰满，向上渐收
        const t = Math.pow(u, 0.82);
        const h = -1.58 + t * 3.02;
        const coneR = (1.0 - Math.pow(t, 0.90)) * 1.44 + 0.04;
        const ang = Math.random() * Math.PI * 2;
        // 偏向锥面外层（既有清晰圆锥轮廓又有内部柔光体积）
        const shellBias = 0.55 + 0.48 * Math.pow(Math.random(), 0.45);
        const r = coneR * shellBias;

        treePos[i3] = Math.cos(ang) * r;
        treePos[i3 + 1] = h + (Math.random() - 0.5) * 0.08;
        treePos[i3 + 2] = Math.sin(ang) * r;

        // 琳娜贝儿樱花粉 + 玫瑰金 + 暖星光交织
        const pick = i % 4;
        if (pick === 0)      { pColors[i3] = 0.98; pColors[i3 + 1] = 0.65; pColors[i3 + 2] = 0.78; } // 樱花粉
        else if (pick === 1) { pColors[i3] = 1.00; pColors[i3 + 1] = 0.85; pColors[i3 + 2] = 0.63; } // 暖香槟金
        else if (pick === 2) { pColors[i3] = 0.95; pColors[i3 + 1] = 0.72; pColors[i3 + 2] = 0.85; } // 兰花粉紫
        else                 { pColors[i3] = 1.00; pColors[i3 + 1] = 0.94; pColors[i3 + 2] = 0.88; } // 星光奶油白

        const isBokeh = Math.random() < 0.11;
        pSizes[i] = isBokeh ? (15.0 + Math.random() * 14.0) : (4.4 + Math.random() * 4.5);
        pBrightness[i] = isBokeh ? 0.72 : 0.92;
        pReveal[i] = clamp(0.14 + ((treePos[i3 + 1] + 1.58) / 3.06) * 0.83 + Math.random() * 0.02, 0.13, 0.98);

      } else {
        // 底部 4 道清晰同心土星光环（中心留出深邃黑瞳 r < 0.58，完全复刻预览图底盘！）
        pIsFloor[i] = 1;
        const ringRadii = [0.68, 1.08, 1.50, 1.96];
        const band = i % 4;
        const isOuterDust = Math.random() < 0.22;
        const baseR = isOuterDust ? (0.65 + Math.random() * 1.95) : (ringRadii[band] + gaussRand() * 0.085);
        const ang = Math.random() * Math.PI * 2;

        treePos[i3] = Math.cos(ang) * baseR;
        treePos[i3 + 1] = -1.64 + gaussRand() * 0.022;
        treePos[i3 + 2] = Math.sin(ang) * baseR;

        if (band % 2 === 0) {
          pColors[i3] = 1.00; pColors[i3 + 1] = 0.87; pColors[i3 + 2] = 0.68;
        } else {
          pColors[i3] = 0.97; pColors[i3 + 1] = 0.72; pColors[i3 + 2] = 0.80;
        }
        pSizes[i] = (Math.random() < 0.12) ? (10.5 + Math.random() * 8.0) : (4.0 + Math.random() * 3.8);
        pBrightness[i] = isOuterDust ? 0.62 : 0.95;
        pReveal[i] = clamp(0.02 + ((baseR - 0.55) / 2.05) * 0.16 + Math.random() * 0.02, 0.02, 0.22);
      }

      // ---------- B. 🎂 三层星光生日蛋糕形态 (整体拔高居中 + 底盘同心光环与星愿树 100% 原位重合！) ----------
      if (i < bodyEnd) {
        const cu = i / bodyEnd;
        if (cu < 0.82) {
          // 拔高后的三层清晰闪耀圆柱蛋糕体（手机上半屏更饱满）
          const nt = cu / 0.82;
          let minY, maxY, rad;
          if (nt < 0.45) {
            minY = -1.56; maxY = -0.70; rad = 1.38; // 底层大蛋糕
          } else if (nt < 0.77) {
            minY = -0.70; maxY =  0.08; rad = 0.98; // 中层香槟金蛋糕
          } else {
            minY =  0.08; maxY =  0.76; rad = 0.64; // 顶层许愿蛋糕
          }

          const ang = Math.random() * Math.PI * 2;
          const rimRoll = Math.random();
          if (rimRoll < 0.34) {
            const onBottomRim = rimRoll < 0.08;
            const ry = onBottomRim ? minY : maxY;
            cakePos[i3] = Math.cos(ang) * (rad + gaussRand() * 0.02);
            cakePos[i3 + 1] = ry + gaussRand() * 0.018;
            cakePos[i3 + 2] = Math.sin(ang) * (rad + gaussRand() * 0.02);
          } else if (rimRoll < 0.50) {
            const rr = rad * Math.sqrt(Math.random());
            cakePos[i3] = Math.cos(ang) * rr;
            cakePos[i3 + 1] = maxY + gaussRand() * 0.015;
            cakePos[i3 + 2] = Math.sin(ang) * rr;
          } else {
            const rr = rad * (0.93 + Math.random() * 0.08);
            const py = minY + Math.random() * (maxY - minY);
            cakePos[i3] = Math.cos(ang) * rr;
            cakePos[i3 + 1] = py;
            cakePos[i3 + 2] = Math.sin(ang) * rr;
          }
        } else {
          // 斜向环绕三层蛋糕的樱花粉发光丝带轨道
          const ang = Math.random() * Math.PI * 2;
          const orbitR = 1.96 + gaussRand() * 0.055;
          const ox = Math.cos(ang) * orbitR;
          const oz = Math.sin(ang) * orbitR;
          const tilt = 0.28;
          cakePos[i3] = ox;
          cakePos[i3 + 1] = -0.22 + ox * Math.sin(tilt) + gaussRand() * 0.025;
          cakePos[i3 + 2] = oz * Math.cos(tilt);
        }
      } else {
        // 蛋糕底盘光环直接复用星愿树完全相同的坐标，切换时底盘光圈纹丝不动、严丝合缝！
        cakePos[i3] = treePos[i3];
        cakePos[i3 + 1] = treePos[i3 + 1];
        cakePos[i3 + 2] = treePos[i3 + 2];
      }

      // ---------- C. ☄ 漫天星河散开形态 (复刻定稿图 4 螺旋星云) ----------
      const arm = i % 3;
      const gRad = 0.45 + Math.pow(Math.random(), 0.72) * 4.6;
      const gAng = gRad * 1.45 + (arm * Math.PI * 2) / 3 + gaussRand() * 0.68;
      const gY = gaussRand() * (1.65 - gRad * 0.16);
      galaxyPos[i3] = Math.cos(gAng) * gRad;
      galaxyPos[i3 + 1] = gY;
      galaxyPos[i3 + 2] = Math.sin(gAng) * gRad;

      curPos[i3] = galaxyPos[i3];
      curPos[i3 + 1] = galaxyPos[i3 + 1];
      curPos[i3 + 2] = galaxyPos[i3 + 2];
    }
  }

  buildFormations();

  // ==================== 6. 创建独立树顶星、独立 3D 生长生日蜡烛组、盲盒挂件与拍立得 ====================
  const billboards = [];

  // 6.1A 独立树顶发光五角星（始终停留在树尖原位柔和绽放/隐去，绝不生硬变身往下拽！）
  const topperEl = document.createElement("div");
  topperEl.className = "bb-item bb-topper";
  const topperImg = document.createElement("img");
  const customTreeTop = CFG.customToppers && CFG.customToppers.treeTopperPng;
  const treeTopSrc = (customTreeTop && customTreeTop.trim()) ? customTreeTop : ART.getTreeTopperUrl();
  topperImg.src = treeTopSrc;
  topperImg.alt = "Star Tree Topper";
  topperEl.appendChild(topperImg);
  bbLayer.appendChild(topperEl);

  const treeStarItem = {
    kind: "tree-star",
    el: topperEl,
    wPx: 76,
    hPx: 76,
    alpha: 0,
    targetAlpha: 1,
    scaleMult: 0.3,
    targetScaleMult: 1,
    cur: [0, 1.58, 0],
    tgt: [0, 1.58, 0],
    tree: [0, 1.58, 0],
    cake: [0, 1.58, 0],
    galaxy: [0, 1.58, 0],
    onClick: function () {
      const rect = topperEl.getBoundingClientRect();
      const ox = rect.left + rect.width * 0.5;
      const oy = rect.top + rect.height * 0.5;
      treeStarItem.scaleMult = 1.38;
      treeStarItem.targetScaleMult = 1.0;
      MUSIC.playCharmBounce("twinkle");
      spawnCharmSparks(ox, oy, "twinkle");
      spawnCharmWhisper(ox, oy - 12, getCharmWhisperText("topStar"), "twinkle");
    }
  };
  billboards.push(treeStarItem);

  // 6.1B 独立 3D 生日蛋糕蜡烛组（拉近贴紧蛋糕糖霜面：顶层 y=0.76，二层 y=0.08，烛底严丝合缝立在糖霜上！）
  const candleItems = [];
  const candleSpecs = [
    { isMain: true,  w: 52, h: 98, cx: 0,     cz: 0,     activeY: 0.75, hiddenY: 0.32 },
    { isMain: false, w: 25, h: 60, cx:  0.78, cz:  0.00, activeY: 0.07, hiddenY: -0.24 },
    { isMain: false, w: 25, h: 60, cx: -0.78, cz:  0.00, activeY: 0.07, hiddenY: -0.24 },
    { isMain: false, w: 25, h: 60, cx:  0.00, cz:  0.78, activeY: 0.07, hiddenY: -0.24 },
    { isMain: false, w: 25, h: 60, cx:  0.00, cz: -0.78, activeY: 0.07, hiddenY: -0.24 }
  ];

  candleSpecs.forEach(function (cs) {
    const cel = document.createElement("div");
    cel.className = "bb-item bb-candle";

    const bodyImg = document.createElement("img");
    bodyImg.className = "candle-body-img";
    bodyImg.src = cs.isMain ? ART.getMainCandleBodyUrl() : ART.getSideCandleBodyUrl();
    bodyImg.alt = "Birthday Candle";

    const flameImg = document.createElement("img");
    flameImg.className = "candle-flame-img";
    flameImg.src = cs.isMain ? ART.getMainCandleFlameUrl() : ART.getSideCandleFlameUrl();
    flameImg.alt = "";

    cel.appendChild(bodyImg);
    cel.appendChild(flameImg);
    bbLayer.appendChild(cel);

    const cItem = {
      kind: "candle",
      isMain: cs.isMain,
      el: cel,
      flameEl: flameImg,
      flameScale: 1.0,
      lastWickSx: 0,
      lastWickSy: 0,
      wPx: cs.w,
      hPx: cs.h,
      alpha: 0,
      targetAlpha: 0,
      growY: 0.15,
      targetGrowY: 0.15,
      cur: [cs.cx, cs.hiddenY, cs.cz],
      tgt: [cs.cx, cs.hiddenY, cs.cz],
      tree: [cs.cx, cs.hiddenY, cs.cz],
      cake: [cs.cx, cs.activeY, cs.cz],
      galaxy: [cs.cx, cs.hiddenY, cs.cz],
      onClick: function () {
        handleCandleDirectTap();
      }
    };
    candleItems.push(cItem);
    billboards.push(cItem);
  });

  // 6.2 精选高清 3D 挂饰：琳娜贝儿 ×2 + 球衣 ×2 + Q版冥想 Haaland + Q版淡定 Olise + 曼城/拜仁围巾 + 生日球票 + 星星人 ×6 + 底层礼盒 ×2
  //     （顺序决定树上从下到上的螺旋位置，同主题刻意错开避免扎堆）
  const ornamentSpecs = [
    { type: "linabell1",   w: 48, h: 70, themeTarget: "linabell", title: "琳娜贝儿 · 经典紫兰花款" },
    { type: "zen9",        w: 44, h: 62, themeTarget: "haaland",  cardId: "haaland-chibi",  whisperStyle: "city",   openCard: true, title: "Haaland · 冥想打坐款" },
    { type: "charm1",      w: 44, h: 56, themeTarget: "twinkle",  title: "星星人 · 斑点小狗款" },
    { type: "jersey17",    w: 52, h: 66, themeTarget: "olise",    cardId: "olise-jersey",   celebrate: "olise",   title: "FC Bayern #17 · Olise" },
    { type: "scarfCity",   w: 38, h: 62, themeTarget: "haaland",  whisperStyle: "city",   title: "曼城天蓝围巾" },
    { type: "charm2",      w: 44, h: 56, themeTarget: "twinkle",  title: "星星人 · 蓝莓小相机款" },
    { type: "ticket",      w: 38, h: 62, themeTarget: "random",   whisperStyle: "ticket", title: "生日专场球票" },
    { type: "charm3",      w: 44, h: 55, themeTarget: "twinkle",  title: "星星人 · 卷发星星毯款" },
    { type: "cool17",      w: 34, h: 70, themeTarget: "olise",    cardId: "olise-chibi",    whisperStyle: "bayern", openCard: true, title: "Olise · 招牌淡定庆祝款" },
    { type: "linabell2",   w: 44, h: 70, themeTarget: "linabell", title: "琳娜贝儿 · 侦探斗篷款" },
    { type: "charm4",      w: 44, h: 55, themeTarget: "twinkle",  title: "星星人 · 小黄鸭欢呼款" },
    { type: "jersey9",     w: 52, h: 66, themeTarget: "haaland",  cardId: "haaland-jersey", celebrate: "haaland", title: "Man City #9 · Haaland" },
    { type: "scarfBayern", w: 38, h: 62, themeTarget: "olise",    whisperStyle: "bayern", title: "拜仁红白围巾" },
    { type: "charm5",    w: 45, h: 55, themeTarget: "twinkle",  title: "星星人 · 太阳花贺卡款" },
    { type: "charm6",    w: 43, h: 55, themeTarget: "twinkle",  title: "星星人 · 红草莓款" },
    { type: "gift",      w: 50, h: 52, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 0 },
    { type: "gift",      w: 48, h: 50, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 1 }
  ];

  const hangingCount = ornamentSpecs.filter(function (s) { return s.type !== "gift"; }).length;
  const giftCount = Math.max(1, ornamentSpecs.length - hangingCount);

  ornamentSpecs.forEach(function (spec, idx) {
    const el = document.createElement("div");
    el.className = "bb-item bb-ornament";
    el.title = spec.title;
    const img = document.createElement("img");
    img.src = ART.getOrnamentUrl(spec.type);
    img.alt = spec.title;
    el.appendChild(img);
    bbLayer.appendChild(el);

    let tx, ty, tz, cx, cy, cz;
    if (spec.type === "gift") {
      // 树与蛋糕底盘同心对齐，礼盒稳稳围在底盘星环上
      const gAng = (spec.giftIdx / giftCount) * Math.PI * 2 + 0.35;
      const rFloor = 1.52 + (spec.giftIdx % 2) * 0.14;
      tx = Math.cos(gAng) * rFloor;
      ty = -1.50;
      tz = Math.sin(gAng) * rFloor;

      cx = tx;
      cy = -1.48;
      cz = tz;
    } else {
      const frac = (idx + 0.5) / hangingCount;
      ty = -1.20 + frac * 2.10;
      const norm = (ty + 1.58) / 3.06;
      const tr = (1.0 - Math.pow(Math.max(0, norm), 0.90)) * 1.46 + 0.15;
      const tang = idx * 2.39996 + 1.18;
      tx = Math.cos(tang) * tr;
      tz = Math.sin(tang) * tr;

      const cAng = (idx / hangingCount) * Math.PI * 2 + 0.45;
      const onLowerRing = (idx % 2 === 0);
      const cR = onLowerRing ? 1.88 : 1.12;
      cx = Math.cos(cAng) * cR;
      cz = Math.sin(cAng) * cR;
      cy = onLowerRing ? (-0.78 + cx * 0.08) : -0.34;
    }

    const gAngAll = idx * 1.95;
    const gR = 1.85 + (idx % 4) * 0.72;

    const itemObj = {
      kind: "ornament",
      el: el,
      wPx: spec.w,
      hPx: spec.h,
      bounceStartMs: 0,
      tiltDeg: spec.type === "gift" ? (((spec.giftIdx % 3) - 1) * 3) : (((idx % 5) - 2) * 3),
      cur: [Math.cos(gAngAll) * gR, (idx % 5 - 2) * 0.52, Math.sin(gAngAll) * gR],
      tgt: [tx, ty, tz],
      tree: [tx, ty, tz],
      cake: [cx, cy, cz],
      galaxy: [Math.cos(gAngAll) * gR, ((idx % 5) - 2) * 0.58, Math.sin(gAngAll) * gR],
      onClick: function () {
        const rect = el.getBoundingClientRect();
        const ox = rect.left + rect.width * 0.5;
        const oy = rect.top + rect.height * 0.5;
        itemObj.bounceStartMs = performance.now();

        if (spec.celebrate) {
          // 两件球衣 (#9 Haaland / #17 Olise) 保留专属进球庆典并弹出球衣专属拍立得卡！
          triggerJerseyCelebration(spec.celebrate, ox, oy, spec.themeTarget, spec.cardId);
        } else if (spec.type === "linabell1" || spec.type === "linabell2") {
          MUSIC.playCharmBounce("linabell");
          spawnCharmSparks(ox, oy, "linabell");
          spawnCharmWhisper(ox, oy - 14, getCharmWhisperText(spec.type), "linabell");
        } else if (spec.type === "gift") {
          MUSIC.playCharmBounce("gift");
          spawnCharmSparks(ox, oy, "gift");
          spawnCharmWhisper(ox, oy - 14, getCharmWhisperText("gift"), "gift");
        } else if (spec.openCard) {
          // 点击 Q 版 Haaland / Olise 小人物：先 Q 弹跳完 (700ms) + 绽放本队星芒 + 顶部台词，落地后再弹出小人专属拍立得！
          MUSIC.playCharmBounce(spec.whisperStyle);
          spawnCharmSparks(ox, oy, spec.whisperStyle);
          showGoalBanner(
            getCharmWhisperText(spec.type),
            spec.themeTarget === "haaland" ? "is-haaland" : "is-olise",
            3000
          );
          const targetIdx = findCardIndex(spec.cardId, spec.themeTarget);
          preloadCardImage(targetIdx);
          if (chibiCardTimer) clearTimeout(chibiCardTimer);
          chibiCardTimer = setTimeout(function () {
            chibiCardTimer = null;
            openCardModal(targetIdx);
          }, 740);
        } else if (spec.whisperStyle) {
          // 冥想 Haaland / 曼城围巾 = 天蓝星芒；淡定 Olise / 拜仁围巾 = 正红星芒；生日球票 = 金色彩纸
          MUSIC.playCharmBounce(spec.whisperStyle);
          spawnCharmSparks(ox, oy, spec.whisperStyle);
          spawnCharmWhisper(ox, oy - 14, getCharmWhisperText(spec.type), spec.whisperStyle);
        } else {
          MUSIC.playCharmBounce("twinkle");
          spawnCharmSparks(ox, oy, "twinkle");
          spawnCharmWhisper(ox, oy - 14, getCharmWhisperText(spec.type), "twinkle");
        }
      }
    };
    billboards.push(itemObj);
  });

  // 6.3 暖调胶片质感拍立得相纸挂件（hideOnTree 的球衣/小人专属卡不重复挂上树，树上保持清爽）
  const treePolaroids = [];
  cardsData.forEach(function (card, cardIdx) {
    if (!card.hideOnTree) {
      treePolaroids.push({ card: card, cardIdx: cardIdx });
    }
  });

  treePolaroids.forEach(function (entry, idx) {
    const card = entry.card;
    const modalIdx = entry.cardIdx;
    const el = document.createElement("div");
    el.className = "bb-item bb-polaroid";

    const photoBox = document.createElement("div");
    photoBox.className = "bb-polaroid-photo";

    const img = document.createElement("img");
    const fallback = ART.getPlaceholderPhotoUrl(card.theme || "memory", modalIdx);
    setImgWithFallback(img, card.image, fallback, card);
    img.alt = card.caption || "Memory";

    const magBadge = document.createElement("span");
    magBadge.className = "bb-polaroid-magnifier";
    magBadge.textContent = "🔍";

    photoBox.appendChild(img);
    photoBox.appendChild(magBadge);
    el.appendChild(photoBox);
    bbLayer.appendChild(el);

    const total = Math.max(1, treePolaroids.length);
    const f = (idx + 0.5) / total;

    // 树上黄金角螺旋分布（上限 <= 0.96，留出树尖纯净空间）
    const ty = -1.28 + f * 2.24;
    const tNorm = (ty + 1.58) / 3.06;
    const tr = (1.0 - Math.pow(Math.max(0, tNorm), 0.90)) * 1.48 + 0.16;
    const tAng = idx * 2.399963;

    // 蛋糕模式：围绕底层与二层中低轨道分布 (cy <= -0.52)，即使转到蛋糕正后方也完全在顶层与蜡烛之下！
    let cx, cy, cz;
    if (idx % 3 === 0) {
      const oa = (idx / total) * Math.PI * 2;
      cx = Math.cos(oa) * 1.92;
      cz = Math.sin(oa) * 1.92;
      cy = -0.88 + cx * 0.08;
    } else if (idx % 3 === 1) {
      const ca = (idx / total) * Math.PI * 2 + 0.55;
      cx = Math.cos(ca) * 1.46;
      cz = Math.sin(ca) * 1.46;
      cy = -1.16;
    } else {
      const ca2 = (idx / total) * Math.PI * 2 + 1.15;
      cx = Math.cos(ca2) * 1.08;
      cz = Math.sin(ca2) * 1.08;
      cy = -0.54;
    }

    // 漫天星河散开坐标
    const gPhi = Math.acos(1 - 2 * f);
    const gTheta = idx * 2.399963;
    const gRad = 1.65 + (idx % 4) * 0.65;
    const gx = Math.sin(gPhi) * Math.cos(gTheta) * gRad * 1.35;
    const gy = Math.cos(gPhi) * gRad * 0.85;
    const gz = Math.sin(gPhi) * Math.sin(gTheta) * gRad * 1.22;

    billboards.push({
      kind: "polaroid",
      el: el,
      wPx: 46,
      hPx: 55,
      tiltDeg: ((idx * 7) % 15) - 7,
      cur: [gx, gy, gz],
      tgt: [Math.cos(tAng) * tr, ty, Math.sin(tAng) * tr],
      tree: [Math.cos(tAng) * tr, ty, Math.sin(tAng) * tr],
      cake: [cx, cy, cz],
      galaxy: [gx, gy, gz],
      onClick: function () {
        openCardModal(modalIdx);
      }
    });
  });

  // 趁拆信封期间在后台静默预热隐藏专属卡（小人物与球衣的拍立得），首次点击也零延迟
  setTimeout(function () {
    cardsData.forEach(function (_, i) {
      preloadCardImage(i);
    });
  }, 800);

  billboards.forEach(function (item) {
    let downX = 0, downY = 0;
    item.el.addEventListener("pointerdown", function (e) {
      downX = e.clientX;
      downY = e.clientY;
    });
    item.el.addEventListener("click", function (e) {
      e.stopPropagation();
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 10 && item.onClick) {
        item.onClick();
      }
    });
  });

  // ==================== 7. 形态切换 (`tree` / `cake` / `galaxy`) ====================
  let currentMode = "tree";
  let lastSculptedMode = "tree";

  const dockBtns = document.querySelectorAll(".dock-btn[data-mode]");

  function applyTargetsForMode(mode, instant) {
    const srcArr = mode === "cake" ? cakePos : (mode === "galaxy" ? galaxyPos : treePos);
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      tgtPos[i] = srcArr[i];
      if (instant) curPos[i] = srcArr[i];
    }

    billboards.forEach(function (b) {
      const t = b[mode] || b.tree;
      b.tgt[0] = t[0];
      b.tgt[1] = t[1];
      b.tgt[2] = t[2];
      if (instant) {
        b.cur[0] = t[0];
        b.cur[1] = t[1];
        b.cur[2] = t[2];
      }
    });

    // 独立控制树顶星的原位绽放/淡出，以及 5 根蛋糕蜡烛的向上生长/缩回（彻底告别换图生硬感！）
    if (mode === "tree") {
      treeStarItem.targetAlpha = 1.0;
      treeStarItem.targetScaleMult = 1.0;
      if (instant) { treeStarItem.alpha = 1.0; treeStarItem.scaleMult = 1.0; }
    } else {
      treeStarItem.targetAlpha = 0.0;
      treeStarItem.targetScaleMult = 0.25;
      if (instant) { treeStarItem.alpha = 0.0; treeStarItem.scaleMult = 0.25; }
    }

    candleItems.forEach(function (c) {
      if (mode === "cake") {
        c.targetAlpha = 1.0;
        c.targetGrowY = 1.0;
        if (instant) { c.alpha = 1.0; c.growY = 1.0; }
      } else {
        c.targetAlpha = 0.0;
        c.targetGrowY = 0.15;
        if (instant) { c.alpha = 0.0; c.growY = 0.15; }
      }
    });
  }

  // ==================== 7.5 生日蛋糕专属：许愿 & 麦克风/长按双通道吹蜡烛引擎 ====================
  const wishState = {
    phase: "idle",        // "idle" | "wishing" | "blown"
    candlesLit: true,
    blowProgress: 0.0,
    windForce: 0.0,
    isHoldingBtn: false,
    holdDownAt: 0,
    autoGustUntil: 0,
    micStream: null,
    micAudioCtx: null,
    micSource: null,
    micAnalyser: null,
    micFreqArr: null,
    micStartMs: 0,
    signalStartedMs: 0,
    calibFrames: 0,
    baseWind: 20.0,
    baseBreath: 10.0,
    isHeadsetMic: false,
    micReady: false,
    dimFactor: 1.0,
    blownAtMs: 0
  };

  function stopMicStream() {
    wishState.micReady = false;
    wishState.isHeadsetMic = false;
    if (MUSIC.setDuck) MUSIC.setDuck(false);
    if (wishState.micSource) {
      try { wishState.micSource.disconnect(); } catch (e) {}
      wishState.micSource = null;
    }
    wishState.micAnalyser = null;
    wishState.micFreqArr = null;
    if (wishState.micStream) {
      try {
        wishState.micStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
      wishState.micStream = null;
    }
    if (wishState.micAudioCtx) {
      try { wishState.micAudioCtx.close(); } catch (e) {}
      wishState.micAudioCtx = null;
    }
  }

  function resetWishBarToIdle() {
    const ui = CFG.uiLabels || {};
    wishState.phase = "idle";
    wishState.blowProgress = 0;
    wishState.windForce = 0;
    wishState.isHoldingBtn = false;
    wishState.autoGustUntil = 0;
    if (elWishBtn) elWishBtn.classList.remove("is-listening");
    if (elWishFill) elWishFill.style.transform = "scaleX(0)";
    if (elWishLabel) {
      elWishLabel.textContent = wishState.candlesLit
        ? (ui.wishPromptBtn || "🕯️ 闭眼许个愿 · 点此吹蜡烛")
        : (ui.wishRelightBtn || "🔥 重新点亮蜡烛");
    }
  }

  function resetCandlesToLit() {
    wishState.candlesLit = true;
    wishState.dimFactor = 1.0;
    wishState.blownAtMs = 0;
    candleItems.forEach(function (c) {
      c.flameScale = 1.0;
      c.el.classList.remove("is-unlit");
    });
    resetWishBarToIdle();
  }

  function enterWishingMode() {
    if (!wishState.candlesLit) {
      relightCandles();
      return;
    }
    const ui = CFG.uiLabels || {};
    wishState.phase = "wishing";
    wishState.blowProgress = 0;
    wishState.windForce = 0;
    wishState.isHoldingBtn = false;
    wishState.autoGustUntil = 0;

    if (elWishBtn) elWishBtn.classList.add("is-listening");
    if (elWishFill) elWishFill.style.transform = "scaleX(0)";
    if (elWishLabel) {
      elWishLabel.textContent = ui.wishHoldBlowBtn || "🌬️ 默念心愿 · 按住或轻触吹灭蜡烛";
    }
    MUSIC.playSparkleChime();

    // 独立分析用 AudioContext + 蓝牙耳机双通道兼容：
    // 1) 若系统允许切换输入源（如 Android），检测到蓝牙耳麦时优先切回机身麦克风；
    // 2) 若系统锁定蓝牙耳麦（如 iOS AirPods，芯片硬件会滤除 <400Hz 风声且采样率降为 16kHz HFP），
    //    自动启用 360–2500Hz 宽频口腔“呼——”气流频谱平坦度检测！
    const HEADSET_RE = /airpods|bluetooth|headset|hands-free|buds|earphone|wireless|bt|耳机|耳麦/i;
    const BUILTIN_RE = /built-in|iphone|bottom|front|back|internal|speakerphone|手机|内置|扬声器/i;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;

    // 关键修复（首次授权必现问题）：
    // 必须在点击按钮的同步用户手势内立刻创建并唤醒 mCtx！
    // 否则首次弹出系统“允许麦克风”对话框耗时 1~3 秒后，在 .then() 里新建的 AudioContext 已脱离用户手势，iOS 会将其挂起导致首次极难吹灭！
    let gestureMicCtx = null;
    if (AudioCtx) {
      try {
        gestureMicCtx = new AudioCtx();
        if (gestureMicCtx.state !== "running") {
          gestureMicCtx.resume().catch(function () {});
        }
      } catch (e) {
        gestureMicCtx = null;
      }
    }

    function updateHeadsetHintFromStream(stream) {
      if (!stream || wishState.phase !== "wishing") return;
      const track = stream.getAudioTracks()[0];
      const label = (track && track.label) || "";
      const settings = (track && track.getSettings) ? track.getSettings() : {};
      const sr = settings.sampleRate || (wishState.micAudioCtx && wishState.micAudioCtx.sampleRate) || 48000;
      if (HEADSET_RE.test(label) || sr <= 24000) {
        wishState.isHeadsetMic = true;
        if (elWishLabel && wishState.phase === "wishing") {
          elWishLabel.textContent = "🌬️ 轻轻「呼——」吹口气 · 或按住吹灭";
        }
      }
    }

    function attachMicStream(stream, reuseCtx) {
      if (wishState.phase !== "wishing" || currentMode !== "cake") {
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (reuseCtx) { try { reuseCtx.close(); } catch (e) {} }
        return;
      }
      if (!AudioCtx) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      if (wishState.micStream && wishState.micStream !== stream) {
        try { wishState.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      }
      if (wishState.micAudioCtx && wishState.micAudioCtx !== reuseCtx) {
        try { wishState.micAudioCtx.close(); } catch (e) {}
      }

      const mCtx = reuseCtx || new AudioCtx();
      if (mCtx.state !== "running") {
        mCtx.resume().catch(function () {});
      }
      mCtx.onstatechange = function () {
        if (!document.hidden && wishState.phase === "wishing" && mCtx === wishState.micAudioCtx && (mCtx.state === "suspended" || mCtx.state === "interrupted")) {
          mCtx.resume().catch(function () {});
        }
      };

      const src = mCtx.createMediaStreamSource(stream);
      const analyser = mCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.36;
      src.connect(analyser);

      wishState.micStream = stream;
      wishState.micAudioCtx = mCtx;
      wishState.micSource = src;
      wishState.micAnalyser = analyser;
      wishState.micFreqArr = new Uint8Array(analyser.frequencyBinCount);
      wishState.micStartMs = performance.now();
      wishState.signalStartedMs = 0;
      wishState.calibFrames = 0;
      wishState.baseWind = 16.0;
      wishState.baseBreath = 8.0;
      wishState.isHeadsetMic = false;
      wishState.micReady = true;

      if (elWishLabel && wishState.phase === "wishing") {
        elWishLabel.textContent = ui.wishMicBlowBtn || "🌬️ 对着麦克风呼气 · 或按住吹灭";
      }
      updateHeadsetHintFromStream(stream);
      // 授权后浏览器才给出设备名：此时重新判断是否连着蓝牙耳机，切换音乐音量档位
      if (MUSIC.refreshOutputRoute) MUSIC.refreshOutputRoute();

      // 首次授权后蓝牙从 A2DP 切到 HFP 通话模式约需 0.4~1.0 秒：延迟复检设备标签并重新唤醒音频上下文（不主动压低背景音乐，避免叠加蓝牙系统音量切换导致音乐变小）
      [420, 950].forEach(function (ms) {
        setTimeout(function () {
          if (wishState.phase !== "wishing" || wishState.micStream !== stream) return;
          if (wishState.micAudioCtx && wishState.micAudioCtx.state !== "running") {
            wishState.micAudioCtx.resume().catch(function () {});
          }
          updateHeadsetHintFromStream(stream);
          if (MUSIC.refreshOutputRoute) MUSIC.refreshOutputRoute();
          if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
            navigator.mediaDevices.enumerateDevices().then(function (devs) {
              if (wishState.phase !== "wishing") return;
              const hasBt = devs.some(function (d) { return d.kind === "audioinput" && HEADSET_RE.test(d.label || ""); });
              if (hasBt) {
                wishState.isHeadsetMic = true;
                if (elWishLabel && wishState.phase === "wishing") {
                  elWishLabel.textContent = "🌬️ 轻轻「呼——」吹口气 · 或按住吹灭";
                }
              }
            }).catch(function () {});
          }
        }, ms);
      });
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      }).then(function (stream) {
        if (wishState.phase !== "wishing" || currentMode !== "cake") {
          stream.getTracks().forEach(function (t) { t.stop(); });
          if (gestureMicCtx) { try { gestureMicCtx.close(); } catch (e) {} }
          return;
        }
        const firstTrack = stream.getAudioTracks()[0];
        const firstLabel = (firstTrack && firstTrack.label) || "";
        attachMicStream(stream, gestureMicCtx);
        gestureMicCtx = null;

        // 如果当前拾音器是蓝牙耳机，且系统暴露了独立的机身内置麦克风（如部分 Android），自动无缝切回机身麦
        if (HEADSET_RE.test(firstLabel) && navigator.mediaDevices.enumerateDevices) {
          navigator.mediaDevices.enumerateDevices().then(function (devices) {
            if (wishState.phase !== "wishing" || currentMode !== "cake") return;
            const builtIn = devices.find(function (d) {
              return d.kind === "audioinput" && d.deviceId && BUILTIN_RE.test(d.label || "") && !HEADSET_RE.test(d.label || "");
            });
            if (!builtIn) return;
            navigator.mediaDevices.getUserMedia({
              audio: {
                deviceId: { exact: builtIn.deviceId },
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false
              }
            }).then(function (phoneStream) {
              const pt = phoneStream.getAudioTracks()[0];
              if (pt && !HEADSET_RE.test(pt.label || "")) {
                attachMicStream(phoneStream, null);
              } else {
                phoneStream.getTracks().forEach(function (t) { t.stop(); });
              }
            }).catch(function () {});
          }).catch(function () {});
        }
      }).catch(function () {
        if (gestureMicCtx) {
          try { gestureMicCtx.close(); } catch (e) {}
          gestureMicCtx = null;
        }
        // 未授权或本地 file:// 打开时静默保持按住/轻触吹灭通道，零报错不打断氛围
      });
    } else if (gestureMicCtx) {
      try { gestureMicCtx.close(); } catch (e) {}
    }
  }

  function extinguishCandles() {
    if (!wishState.candlesLit) return;
    const ui = CFG.uiLabels || {};
    wishState.phase = "blown";
    wishState.candlesLit = false;
    wishState.blowProgress = 0;
    wishState.windForce = 0;
    wishState.isHoldingBtn = false;
    wishState.autoGustUntil = 0;
    wishState.blownAtMs = performance.now();

    stopMicStream();

    if (elWishBtn) elWishBtn.classList.remove("is-listening");
    if (elWishFill) elWishFill.style.transform = "scaleX(0)";
    if (elWishLabel) {
      elWishLabel.textContent = ui.wishRelightBtn || "🔥 重新点亮蜡烛";
    }

    // 5 根蜡烛烛芯同时升起袅袅珠光青烟 + 飞向星空的许愿金粉！
    candleItems.forEach(function (c) {
      c.el.classList.add("is-unlit");
      if (c.lastWickSx > 0 && c.lastWickSy > 0) {
        for (let s = 0; s < 7; s++) {
          trailParticles.push({
            kind: "smoke",
            x: c.lastWickSx + (Math.random() - 0.5) * 4,
            y: c.lastWickSy - s * 2,
            vx: 0.28 + Math.random() * 0.35,
            vy: -0.75 - Math.random() * 0.65,
            gravity: -0.008,
            swayPhase: Math.random() * Math.PI * 2,
            size: (c.isMain ? 5.2 : 3.8) + Math.random() * 2.0,
            growRate: 0.14,
            color: "#f6e8f0",
            alpha: 0.68,
            decay: 0.009 + Math.random() * 0.004
          });
        }
        for (let k = 0; k < 6; k++) {
          trailParticles.push({
            kind: k % 2 === 0 ? "star" : "dot",
            x: c.lastWickSx + (Math.random() - 0.5) * 10,
            y: c.lastWickSy,
            vx: (Math.random() - 0.5) * 1.8,
            vy: -1.4 - Math.random() * 2.2,
            gravity: -0.012,
            size: 2.2 + Math.random() * 2.6,
            color: k % 2 === 0 ? "#ffe596" : "#ffc2dc",
            alpha: 0.95,
            decay: 0.014 + Math.random() * 0.008
          });
        }
      }
    });

    // 微暗 0.24s 后：响起许愿竖琴琶音 + 背景夜空绽放迪士尼城堡浪漫烟花秀 + 流星划过 + 烫金横幅！
    setTimeout(function () {
      if (wishState.candlesLit) return;
      MUSIC.playWishGranted();
      showGoalBanner(
        ui.wishGrantedBanner || "✨ Wish Granted · 愿你岁岁皆如愿 ✨",
        "is-wish",
        1600
      );
      launchDisneyFireworksShow();
      [200, 950, 2100].forEach(function (delayMs) {
        setTimeout(spawnMeteor, delayMs);
      });
    }, 240);
  }

  function relightCandles() {
    clearScheduledFireworks();
    const ui = CFG.uiLabels || {};
    wishState.candlesLit = true;
    wishState.phase = "idle";
    wishState.blowProgress = 0;
    wishState.windForce = 0;
    wishState.dimFactor = 1.0;
    wishState.blownAtMs = 0;

    candleItems.forEach(function (c) {
      c.el.classList.remove("is-unlit");
      if (c.lastWickSx > 0 && c.lastWickSy > 0) {
        spawnBurst(c.lastWickSx, c.lastWickSy, c.isMain ? 16 : 9);
      }
    });

    if (elWishBtn) elWishBtn.classList.remove("is-listening");
    if (elWishFill) elWishFill.style.transform = "scaleX(0)";
    if (elWishLabel) {
      elWishLabel.textContent = ui.wishPromptBtn || "🕯️ 闭眼许个愿 · 点此吹蜡烛";
    }
    MUSIC.playSparkleChime();
  }

  function handleCandleDirectTap() {
    if (currentMode !== "cake") return;
    if (!wishState.candlesLit || wishState.phase === "blown") {
      relightCandles();
    } else if (wishState.phase === "idle") {
      enterWishingMode();
    } else if (wishState.phase === "wishing") {
      wishState.autoGustUntil = performance.now() + 520;
    }
  }

  if (elWishBtn) {
    let downPhase = "";

    elWishBtn.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      downPhase = wishState.phase;
      if (wishState.phase === "wishing") {
        wishState.isHoldingBtn = true;
        wishState.holdDownAt = performance.now();
      }
    });

    const endWishHold = function () {
      if (downPhase === "wishing") {
        const heldMs = performance.now() - wishState.holdDownAt;
        if (heldMs < 350 && wishState.phase === "wishing" && wishState.candlesLit) {
          // 轻触一下也温柔吹出一口持续 0.52 秒的微风将蜡烛吹灭
          wishState.autoGustUntil = performance.now() + 520;
        }
      }
      wishState.isHoldingBtn = false;
    };

    window.addEventListener("pointerup", endWishHold);
    window.addEventListener("pointercancel", endWishHold);

    elWishBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (downPhase === "wishing") {
        downPhase = "";
        return;
      }
      downPhase = "";
      if (!wishState.candlesLit || wishState.phase === "blown") {
        relightCandles();
      } else if (wishState.phase === "idle") {
        enterWishingMode();
      } else if (wishState.phase === "wishing") {
        wishState.autoGustUntil = performance.now() + 520;
      }
    });
  }

  function switchMode(mode) {
    if (mode !== "tree" && mode !== "cake" && mode !== "galaxy") return;
    if (introState.active) finishIntroImmediately();
    currentMode = mode;
    if (mode === "tree" || mode === "cake") {
      lastSculptedMode = mode;
      targetCamDist = 5.45;
    } else {
      targetCamDist = 4.35;
    }

    elUniverseStage.classList.toggle("is-cake-mode", mode === "cake");
    if (elCakeWishWrap) {
      elCakeWishWrap.classList.toggle("is-hidden", mode !== "cake");
    }
    if (mode !== "cake") {
      clearScheduledFireworks();
      stopMicStream();
      if (wishState.phase === "wishing") {
        resetWishBarToIdle();
      }
    } else if (elWishLabel) {
      const ui = CFG.uiLabels || {};
      elWishLabel.textContent = wishState.candlesLit
        ? (ui.wishPromptBtn || "🕯️ 闭眼许个愿 · 点此吹蜡烛")
        : (ui.wishRelightBtn || "🔥 重新点亮蜡烛");
    }

    applyTargetsForMode(mode, false);

    dockBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-mode") === mode);
    });
  }

  dockBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchMode(btn.getAttribute("data-mode"));
    });
  });

  applyTargetsForMode("tree", false);

  // ==================== 8. 鼠标 & 触控双端丝滑手势 ====================
  let yaw = 0.0;
  let pitch = 0.22; // 默认微俯视角（关键！展现底部四道同心椭圆星环与三层蛋糕立体顶面！）
  let velYaw = 0.0;
  let velPitch = 0.0;

  let camDist = 5.45;
  let targetCamDist = 5.45;

  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let activePointers = new Map();
  let lastPinchDist = 0;
  let lastTapTime = 0;

  function onPointerDown(e) {
    if (!elModal.classList.contains("is-hidden")) return;
    if (!elEnvelopeStage.classList.contains("is-leaving")) return;

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      isDragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    } else if (activePointers.size === 2) {
      isDragging = false;
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  }

  function onPointerMove(e) {
    const prevX = lastPtrX || e.clientX;
    const prevY = lastPtrY || e.clientY;

    if (Math.hypot(e.clientX - prevX, e.clientY - prevY) > 3) {
      spawnTrailPoint(e.clientX, e.clientY, e.clientX - prevX, e.clientY - prevY);
    }

    if (!activePointers.has(e.pointerId)) {
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      return;
    }

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) {
        const ratio = dist / lastPinchDist;
        targetCamDist = clamp(targetCamDist / ratio, 3.2, 7.3);

        if (targetCamDist < 4.25 && currentMode !== "galaxy") {
          switchMode("galaxy");
        } else if (targetCamDist > 5.75 && currentMode === "galaxy") {
          switchMode(lastSculptedMode);
        }
      }
      lastPinchDist = dist;
    } else if (isDragging && activePointers.size === 1) {
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      velYaw = dx * 0.0065;
      velPitch = dy * 0.0042;
      yaw += velYaw;
      pitch = clamp(pitch + velPitch, -0.18, 0.52);
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    }
  }

  function onPointerUp(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    if (activePointers.size === 0) isDragging = false;
  }

  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  pCanvas.addEventListener("wheel", function (e) {
    e.preventDefault();
    targetCamDist = clamp(targetCamDist + e.deltaY * 0.0028, 3.3, 7.2);
    if (targetCamDist < 4.25 && currentMode !== "galaxy") {
      switchMode("galaxy");
    } else if (targetCamDist > 5.75 && currentMode === "galaxy") {
      switchMode(lastSculptedMode);
    }
  }, { passive: false });

  pCanvas.addEventListener("click", function (e) {
    const now = performance.now();
    if (now - lastTapTime < 320) {
      spawnBurst(e.clientX, e.clientY, 24);
      switchMode(currentMode === "galaxy" ? lastSculptedMode : "galaxy");
      lastTapTime = 0;
    } else {
      lastTapTime = now;
    }
  });

  // ==================== 9. WebGL HDR 流光散景粒子着色器 ====================
  let gl = pCanvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
  let glProgram = null;
  let posBuffer, colBuffer, sizeBuffer, phaseBuffer, brightBuffer, revealBuffer;
  let aPosLoc, aColLoc, aSizeLoc, aPhaseLoc, aBrightLoc, aRevealLoc;
  let uViewSizeLoc, uCenterLoc, uFocalLoc, uCamDistLoc, uTimeLoc, uDprLoc, uIntroProgLoc, uDimFactorLoc;
  let ctx2dFallback = null;

  function initWebGL() {
    if (!gl) {
      ctx2dFallback = pCanvas.getContext("2d");
      return;
    }

    const vsSource = `
      attribute vec3 aPos;
      attribute vec3 aCol;
      attribute float aSize;
      attribute float aPhase;
      attribute float aBright;
      attribute float aReveal;

      uniform vec2 uViewSize;
      uniform vec2 uCenter;
      uniform float uFocal;
      uniform float uCamDist;
      uniform float uTime;
      uniform float uDpr;
      uniform float uIntroProg;
      uniform float uDimFactor;

      varying vec3 vCol;
      varying float vAlpha;
      varying float vIsBokeh;

      void main() {
        float introMask = 1.0;
        float ignite = 0.0;
        if (uIntroProg < 1.15) {
          introMask = smoothstep(aReveal, aReveal + 0.055, uIntroProg);
          if (introMask <= 0.004) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            return;
          }
          float dProg = uIntroProg - (aReveal + 0.018);
          ignite = exp(-dProg * dProg * 520.0);
        }

        float depth = uCamDist - aPos.z;
        if (depth < 0.35) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          return;
        }
        float scale = uFocal / depth;
        vec2 screenPx = uCenter + vec2(aPos.x, -aPos.y) * scale;
        vec2 clip = (screenPx / uViewSize) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

        float twinkle = 0.72 + 0.28 * sin(uTime * 2.8 + aPhase);
        float perspScale = scale / 185.0;
        float rawPt = aSize * perspScale * uDpr * (0.88 + 0.24 * twinkle) * (0.35 + 0.65 * introMask) * (1.0 + 0.40 * ignite);
        gl_PointSize = clamp(rawPt, 1.8 * uDpr, 40.0 * uDpr);

        vCol = mix(aCol, vec3(1.0, 0.97, 0.86), ignite * 0.76);
        vIsBokeh = step(11.0, aSize);
        vAlpha = twinkle * aBright * clamp(5.8 / depth, 0.28, 1.15) * introMask * (1.0 + 0.75 * ignite) * uDimFactor;
      }
    `;

    const fsSource = `
      precision mediump float;
      varying vec3 vCol;
      varying float vAlpha;
      varying float vIsBokeh;

      void main() {
        vec2 d = (gl_PointCoord - vec2(0.5)) * 2.0;
        float r = length(d);
        if (r > 1.0) discard;

        // 小粒子呈现璀璨明亮白金星核+暖粉光晕；大粒子呈现梦幻柔焦散景光团
        float sharpCore = exp(-r * r * 7.5);
        float softGlow  = pow(1.0 - r, 2.4) * 0.62;
        float bokehDisc = pow(1.0 - r * r, 2.0) * 0.34;

        float intensity = mix(sharpCore + softGlow, bokehDisc + sharpCore * 0.35, vIsBokeh);
        vec3 hotCoreCol = mix(vCol, vec3(1.0, 0.98, 0.94), sharpCore * 0.72);
        gl_FragColor = vec4(hotCoreCol, clamp(intensity * vAlpha, 0.0, 1.0));
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) {
      gl = null;
      ctx2dFallback = pCanvas.getContext("2d");
      return;
    }

    glProgram = gl.createProgram();
    gl.attachShader(glProgram, vs);
    gl.attachShader(glProgram, fs);
    gl.linkProgram(glProgram);

    if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
      gl = null;
      ctx2dFallback = pCanvas.getContext("2d");
      return;
    }

    gl.useProgram(glProgram);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    aPosLoc = gl.getAttribLocation(glProgram, "aPos");
    aColLoc = gl.getAttribLocation(glProgram, "aCol");
    aSizeLoc = gl.getAttribLocation(glProgram, "aSize");
    aPhaseLoc = gl.getAttribLocation(glProgram, "aPhase");
    aBrightLoc = gl.getAttribLocation(glProgram, "aBright");
    aRevealLoc = gl.getAttribLocation(glProgram, "aReveal");

    uViewSizeLoc = gl.getUniformLocation(glProgram, "uViewSize");
    uCenterLoc = gl.getUniformLocation(glProgram, "uCenter");
    uFocalLoc = gl.getUniformLocation(glProgram, "uFocal");
    uCamDistLoc = gl.getUniformLocation(glProgram, "uCamDist");
    uTimeLoc = gl.getUniformLocation(glProgram, "uTime");
    uDprLoc = gl.getUniformLocation(glProgram, "uDpr");
    uIntroProgLoc = gl.getUniformLocation(glProgram, "uIntroProg");
    uDimFactorLoc = gl.getUniformLocation(glProgram, "uDimFactor");

    posBuffer = gl.createBuffer();

    colBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pColors, gl.STATIC_DRAW);

    sizeBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pSizes, gl.STATIC_DRAW);

    phaseBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, phaseBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pPhases, gl.STATIC_DRAW);

    brightBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, brightBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pBrightness, gl.STATIC_DRAW);

    revealBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, revealBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pReveal, gl.STATIC_DRAW);
  }

  initWebGL();

  const worldPos = new Float32Array(PARTICLE_COUNT * 3);

  let smoothCenterX = (viewW >= 900) ? viewW * 0.705 : viewW * 0.50;
  let smoothCenterY = (viewW >= 900) ? viewH * 0.508 : viewH * 0.468;

  function handleResize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    pCanvas.width = Math.floor(viewW * dpr);
    pCanvas.height = Math.floor(viewH * dpr);

    trailCanvas.width = Math.floor(viewW * dpr);
    trailCanvas.height = Math.floor(viewH * dpr);
    trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSkyStars();

    if (gl) {
      gl.viewport(0, 0, pCanvas.width, pCanvas.height);
    }
  }

  window.addEventListener("resize", handleResize);
  handleResize();

  // ==================== 10. 60fps 主渲染循环 ====================
  function rotate3D(x, y, z, cosY, sinY, cosP, sinP) {
    const rx = x * cosY + z * sinY;
    const rz1 = -x * sinY + z * cosY;
    const ry = y * cosP - rz1 * sinP;
    const rz = y * sinP + rz1 * cosP;
    return [rx, ry, rz];
  }

  const startTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const tSec = (now - startTime) * 0.001;

    updateAndDrawSky(now);

    if (!isDragging) {
      yaw += velYaw + (introState.active && !introState.starLit ? 0.0006 : 0.0022);
      pitch = clamp(pitch + velPitch, -0.18, 0.52);
      velYaw *= 0.93;
      velPitch *= 0.91;
    }

    camDist += (targetCamDist - camDist) * 0.085;

    // 锁死树与蛋糕完全统一的垂直镜头高度，保证底盘同心光圈切换时 100% 严丝合缝！
    const isDesktop = viewW >= 900;
    const desiredCenterX = isDesktop
      ? (currentMode === "galaxy" ? viewW * 0.54 : viewW * 0.705)
      : viewW * 0.50;
    const desiredCenterY = isDesktop ? viewH * 0.508 : viewH * 0.468;

    smoothCenterX += (desiredCenterX - smoothCenterX) * 0.08;
    smoothCenterY += (desiredCenterY - smoothCenterY) * 0.08;

    const minDim = Math.min(viewW, viewH);
    const focal = isDesktop ? (minDim * 0.95) : (minDim * 1.05);

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // 螺旋流光彗星画树开场状态更新
    if (introState.active) {
      const raw = clamp((now - introState.startMs) / introState.durationMs, 0.0, 1.22);
      if (raw <= 1.0) {
        const sm = raw * raw * (3.0 - 2.0 * raw);
        introState.prog = sm * 1.02;
      } else {
        introState.prog = 1.02 + (raw - 1.0) * 0.6;
      }

      if (introState.prog <= 1.00) {
        let cx, cy, cz;
        if (introState.prog < 0.12) {
          const preU = introState.prog / 0.12;
          const preAng = -Math.PI + preU * Math.PI;
          const preR = preU * 1.48;
          cx = Math.cos(preAng) * preR;
          cy = -1.62 + preU * 0.04;
          cz = Math.sin(preAng) * preR;
        } else {
          const cu = clamp((introState.prog - 0.12) / 0.86, 0.0, 1.0);
          cy = -1.58 + cu * 3.16;
          const cr = (1.0 - Math.pow(cu, 0.90)) * 1.48 * (1.0 - cu * 0.02);
          const cAng = -cu * Math.PI * 6.8;
          cx = Math.cos(cAng) * cr;
          cz = Math.sin(cAng) * cr;
        }
        introState.cometTrail3D.push([cx, cy, cz]);
        if (introState.cometTrail3D.length > 30) {
          introState.cometTrail3D.shift();
        }

        if (introState.prog > 0.05 && Math.random() < 0.78) {
          const cRot = rotate3D(cx, cy, cz, cosY, sinY, cosP, sinP);
          const cDepth = camDist - cRot[2];
          if (cDepth > 0.45) {
            const cSc = focal / cDepth;
            spawnTrailPoint(
              smoothCenterX + cRot[0] * cSc,
              smoothCenterY - cRot[1] * cSc,
              (Math.random() - 0.5) * 4,
              1.4
            );
          }
        }
      } else if (introState.cometTrail3D.length > 0) {
        introState.cometTrail3D.shift();
        if (introState.cometTrail3D.length > 0) introState.cometTrail3D.shift();
      }

      if (introState.prog >= 0.98 && !introState.starLit) {
        introState.starLit = true;
        treeStarItem.alpha = 0.85;
        treeStarItem.targetAlpha = 1.0;
        treeStarItem.scaleMult = 1.45;
        treeStarItem.targetScaleMult = 1.0;

        const topRot = rotate3D(0, 1.58, 0, cosY, sinY, cosP, sinP);
        const topDepth = camDist - topRot[2];
        if (topDepth > 0.5) {
          const topSx = smoothCenterX + topRot[0] * (focal / topDepth);
          const topSy = smoothCenterY - topRot[1] * (focal / topDepth);
          spawnBurst(topSx, topSy, 36);
          shockwaves.push({
            x: topSx,
            y: topSy,
            r: 8,
            maxR: minDim * 0.18,
            color: "#ffe6a3",
            alpha: 0.76
          });
        }
        MUSIC.playSparkleChime();
        elUniverseStage.classList.remove("is-intro-playing");
      }

      if (introState.starLit) {
        introState.ornamentAlpha = Math.min(1.0, introState.ornamentAlpha + 0.032);
        if (introState.ornamentAlpha >= 1.0 && introState.cometTrail3D.length === 0 && introState.prog >= 1.06) {
          introState.active = false;
          introState.prog = 1.25;
        }
      }
    }

    const floorSpin = tSec * 0.20;
    const cosF = Math.cos(floorSpin);
    const sinF = Math.sin(floorSpin);

    const lerpFactor = 0.072;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      curPos[i3] += (tgtPos[i3] - curPos[i3]) * lerpFactor;
      curPos[i3 + 1] += (tgtPos[i3 + 1] - curPos[i3 + 1]) * lerpFactor;
      curPos[i3 + 2] += (tgtPos[i3 + 2] - curPos[i3 + 2]) * lerpFactor;

      let px = curPos[i3];
      let py = curPos[i3 + 1];
      let pz = curPos[i3 + 2];

      if (pIsFloor[i] && currentMode !== "galaxy") {
        const fx = px * cosF + pz * sinF;
        const fz = -px * sinF + pz * cosF;
        px = fx;
        pz = fz;
      }

      py += Math.sin(tSec * 1.5 + pPhases[i]) * 0.012;

      const rx = px * cosY + pz * sinY;
      const rz1 = -px * sinY + pz * cosY;
      const ry = py * cosP - rz1 * sinP;
      const rz = py * sinP + rz1 * cosP;

      worldPos[i3] = rx;
      worldPos[i3 + 1] = ry;
      worldPos[i3 + 2] = rz;
    }

    // 生日蛋糕许愿吹蜡烛：机身麦低频风噪 (85–560Hz) + 蓝牙耳机宽频呼气声 (380–2500Hz) 双通道自适应检测
    if (wishState.phase === "wishing" && wishState.candlesLit && currentMode === "cake") {
      let micWind = 0.0;
      let micPreview = 0.0;
      let micFromBreath = false;
      if (wishState.micReady && wishState.micAnalyser && wishState.micFreqArr) {
        if (wishState.micAudioCtx && (wishState.micAudioCtx.state === "suspended" || wishState.micAudioCtx.state === "interrupted")) {
          wishState.micAudioCtx.resume().catch(function () {});
        }
        const fArr = wishState.micFreqArr;
        wishState.micAnalyser.getByteFrequencyData(fArr);

        // 根据当前采样率动态换算频率区间（兼容 48kHz 机身麦与 16kHz/8kHz 蓝牙 HFP 通话采样率！）
        const sr = (wishState.micAudioCtx && wishState.micAudioCtx.sampleRate) || 48000;
        const binHz = sr / (fArr.length * 2);
        const maxBinIdx = fArr.length - 1;

        const lowStart = Math.max(1, Math.round(85 / binHz));
        const lowEnd = Math.min(maxBinIdx, Math.max(lowStart + 1, Math.round(560 / binHz)));
        let lowSum = 0;
        for (let b = lowStart; b <= lowEnd; b++) lowSum += fArr[b];
        const lowAvg = lowSum / (lowEnd - lowStart + 1);

        const midStart = Math.min(maxBinIdx, Math.max(2, Math.round(1300 / binHz)));
        const midEnd = Math.min(maxBinIdx, Math.max(midStart + 1, Math.round(3500 / binHz)));
        let midSum = 0;
        for (let b = midStart; b <= midEnd; b++) midSum += fArr[b];
        const midAvg = midSum / (midEnd - midStart + 1);

        // 蓝牙耳麦硬件会滤除低频风声，但嘴唇“呼——”的气流会在 380–2500Hz 产生平坦均匀的宽频摩擦声
        const brStart = Math.max(2, Math.round(380 / binHz));
        const brEnd = Math.min(maxBinIdx, Math.max(brStart + 3, Math.round(2500 / binHz)));
        let brSum = 0;
        let brMax = 0;
        for (let b = brStart; b <= brEnd; b++) {
          const v = fArr[b];
          brSum += v;
          if (v > brMax) brMax = v;
        }
        const brCount = brEnd - brStart + 1;
        const breathAvg = brSum / brCount;
        let activeBins = 0;
        if (brMax > 6) {
          const cut = brMax * 0.35;
          for (let b = brStart; b <= brEnd; b++) {
            if (fArr[b] >= cut) activeBins++;
          }
        }
        const flatness = brMax > 6 ? (breathAvg / brMax) : 0;
        const activeRatio = activeBins / brCount;

        // 等待出现真实非零音频帧后再开始校准（不设短超时，防止首次权限弹窗与蓝牙 A2DP->HFP 切换期间用全 0 或爆音帧错误校准！）
        if (wishState.signalStartedMs === 0) {
          if (lowAvg > 1.2 || brMax > 2.5) {
            wishState.signalStartedMs = now;
          }
        }

        const sinceSignal = wishState.signalStartedMs > 0 ? (now - wishState.signalStartedMs) : -1;
        if (sinceSignal >= 0 && sinceSignal < 160) {
          // 跳过蓝牙首次切入 HFP 通话模式前 160ms 的连接瞬态电流/爆音，不纳入底噪！
        } else if (sinceSignal >= 160 && sinceSignal < 380) {
          // 严格限制初始底噪上限，绝不被瞬态噪声把门槛锁死在高位
          const sLow = Math.min(lowAvg, 48);
          const sBr = Math.min(breathAvg, 18);
          if (wishState.calibFrames === 0) {
            wishState.baseWind = sLow;
            wishState.baseBreath = sBr;
          } else {
            wishState.baseWind = wishState.baseWind * 0.70 + sLow * 0.30;
            wishState.baseBreath = wishState.baseBreath * 0.70 + sBr * 0.30;
          }
          wishState.calibFrames++;
        } else if (sinceSignal >= 380) {
          // 通道 A：机身麦克风直吹低频风压
          const lowThreshold = Math.max(52, wishState.baseWind + 22);
          const windDominant = (lowAvg >= midAvg + 10) || (lowAvg > 178);
          let directWind = 0.0;
          if (lowAvg >= lowThreshold && windDominant) {
            directWind = clamp((lowAvg - lowThreshold + 15) / 68, 0.24, 1.0);
          }

          // 通道 B：宽频“呼——”气流检测（蓝牙耳麦主要靠这一路）
          // 八音盒纯音只点亮极少数离散频点，而人类吹气宽频摩擦声会铺满频段。
          // 蓝牙耳麦离嘴近、自带增益，门槛要明显更高，避免呼吸 / 说话 / 环境声误吹灭
          const onHeadset = wishState.isHeadsetMic || !!MUSIC.headphoneMode;
          const breathThreshold = onHeadset
            ? Math.max(30, wishState.baseBreath + 18)
            : Math.max(20, wishState.baseBreath + 12);
          const isBroadbandBreath = onHeadset
            ? (flatness >= 0.45) && (activeRatio >= 0.55)
            : (flatness >= 0.40) && (activeRatio >= 0.46);
          let breathWind = 0.0;
          if (breathAvg >= breathThreshold && isBroadbandBreath) {
            breathWind = clamp((breathAvg - breathThreshold + 4) / 32, 0.20, 1.0);
          }

          micWind = Math.max(directWind, breathWind);
          // 只靠气流通道触发时进度涨得更慢：需要持续吹约 1 秒以上，短促的呼吸声不会吹灭
          micFromBreath = breathWind > directWind;

          if (micWind <= 0) {
            if (lowAvg > wishState.baseWind + 9) {
              micPreview = Math.max(micPreview, clamp((lowAvg - wishState.baseWind - 9) / 38, 0, 0.45));
            }
            if (breathAvg > wishState.baseBreath + 4 && flatness >= 0.30) {
              micPreview = Math.max(micPreview, clamp((breathAvg - wishState.baseBreath - 4) / 22, 0, 0.45));
            }
            // 底噪快速向下贴合安静环境（若刚切入蓝牙时底噪偏高，安静 0.15s 即刻自动回落到真实底噪！）
            if (lowAvg < wishState.baseWind) {
              wishState.baseWind = wishState.baseWind * 0.80 + lowAvg * 0.20;
            } else if (!windDominant) {
              wishState.baseWind = Math.min(85, wishState.baseWind * 0.992 + lowAvg * 0.008);
            }
            if (breathAvg < wishState.baseBreath) {
              wishState.baseBreath = wishState.baseBreath * 0.80 + breathAvg * 0.20;
            } else if (!isBroadbandBreath) {
              wishState.baseBreath = Math.min(36, wishState.baseBreath * 0.992 + breathAvg * 0.008);
            }
          }
        }
      }

      const holdWind = wishState.isHoldingBtn ? 0.90 : 0.0;
      const gustWind = (now < wishState.autoGustUntil) ? 0.96 : 0.0;
      const activeWind = Math.max(micWind, holdWind, gustWind);

      wishState.windForce += (Math.max(activeWind, micPreview) - wishState.windForce) * 0.28;

      if (activeWind > 0.15) {
        const breathOnly = micFromBreath && holdWind === 0 && gustWind === 0;
        const step = breathOnly ? (0.008 + activeWind * 0.010) : (0.016 + activeWind * 0.022);
        wishState.blowProgress = Math.min(1.0, wishState.blowProgress + step);
      } else {
        // 蓝牙耳麦停吹后进度回落更快，零碎的气声不会累积
        const decay = (wishState.isHeadsetMic || MUSIC.headphoneMode) ? 0.035 : 0.02;
        wishState.blowProgress = Math.max(0.0, wishState.blowProgress - decay);
      }

      if (elWishFill) {
        elWishFill.style.transform = "scaleX(" + wishState.blowProgress.toFixed(3) + ")";
      }

      if (wishState.blowProgress >= 1.0) {
        extinguishCandles();
      }
    } else {
      wishState.windForce *= 0.85;
    }

    if (!wishState.candlesLit && wishState.blownAtMs > 0 && currentMode === "cake") {
      const dtB = (now - wishState.blownAtMs) * 0.001;
      let targetDim = 1.0;
      if (dtB < 0.48) {
        targetDim = 0.52; // 吹灭瞬间温馨微暗
      } else if (dtB < 1.45) {
        targetDim = 1.16; // 流星雨划过时星光璀璨绽放
      } else {
        targetDim = 1.0;
      }
      wishState.dimFactor += (targetDim - wishState.dimFactor) * 0.09;
    } else {
      wishState.dimFactor += (1.0 - wishState.dimFactor) * 0.10;
    }

    if (gl && glProgram) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(glProgram);

      gl.uniform2f(uViewSizeLoc, viewW, viewH);
      gl.uniform2f(uCenterLoc, smoothCenterX, smoothCenterY);
      gl.uniform1f(uFocalLoc, focal);
      gl.uniform1f(uCamDistLoc, camDist);
      gl.uniform1f(uTimeLoc, tSec);
      gl.uniform1f(uDprLoc, dpr);
      gl.uniform1f(uIntroProgLoc, introState.prog);
      gl.uniform1f(uDimFactorLoc, wishState.dimFactor);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, worldPos, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colBuffer);
      gl.enableVertexAttribArray(aColLoc);
      gl.vertexAttribPointer(aColLoc, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
      gl.enableVertexAttribArray(aSizeLoc);
      gl.vertexAttribPointer(aSizeLoc, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, phaseBuffer);
      gl.enableVertexAttribArray(aPhaseLoc);
      gl.vertexAttribPointer(aPhaseLoc, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, brightBuffer);
      gl.enableVertexAttribArray(aBrightLoc);
      gl.vertexAttribPointer(aBrightLoc, 1, gl.FLOAT, false, 0, 0);

      if (aRevealLoc >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, revealBuffer);
        gl.enableVertexAttribArray(aRevealLoc);
        gl.vertexAttribPointer(aRevealLoc, 1, gl.FLOAT, false, 0, 0);
      }

      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
    } else if (ctx2dFallback) {
      ctx2dFallback.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2dFallback.clearRect(0, 0, viewW, viewH);
      ctx2dFallback.globalCompositeOperation = "lighter";
      for (let i = 0; i < PARTICLE_COUNT; i += 3) {
        if (introState.prog < pReveal[i]) continue;
        const i3 = i * 3;
        const depth = camDist - worldPos[i3 + 2];
        if (depth < 0.4) continue;
        const sc = focal / depth;
        const sx = smoothCenterX + worldPos[i3] * sc;
        const sy = smoothCenterY - worldPos[i3 + 1] * sc;
        const rad = clamp(pSizes[i] * sc * 0.0022, 1.0, 7.0);
        const r = Math.floor(pColors[i3] * 255);
        const g = Math.floor(pColors[i3 + 1] * 255);
        const b = Math.floor(pColors[i3 + 2] * 255);
        ctx2dFallback.fillStyle = "rgba(" + r + "," + g + "," + b + ",0.82)";
        ctx2dFallback.beginPath();
        ctx2dFallback.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx2dFallback.fill();
      }
    }

    // 同步投影更新：树顶星、3D 生长蜡烛组、盲盒挂件与 100% 不透明实心拍立得（彻底消除半透明光影重影！）
    const uiScale = isDesktop ? 1.0 : 0.66;
    for (let bIdx = 0; bIdx < billboards.length; bIdx++) {
      const b = billboards[bIdx];
      b.cur[0] += (b.tgt[0] - b.cur[0]) * 0.075;
      b.cur[1] += (b.tgt[1] - b.cur[1]) * 0.075;
      b.cur[2] += (b.tgt[2] - b.cur[2]) * 0.075;

      const isStaticTop = (b.kind === "tree-star" || b.kind === "candle");
      const bob = isStaticTop
        ? (Math.sin(tSec * 2.2 + bIdx) * 0.008)
        : (Math.sin(tSec * 1.5 + bIdx * 0.85) * 0.022);

      const rot = rotate3D(b.cur[0], b.cur[1] + bob, b.cur[2], cosY, sinY, cosP, sinP);
      const depth = camDist - rot[2];

      if (depth < 0.55) {
        b.el.style.opacity = "0";
        b.el.style.pointerEvents = "none";
        continue;
      }

      const persp = clamp((focal / depth) / (focal / 5.45), 0.38, 2.2);
      const sx = smoothCenterX + rot[0] * (focal / depth);
      const sy = smoothCenterY - rot[1] * (focal / depth);

      const wPx = b.wPx * uiScale;
      const hPx = b.hPx * uiScale;

      if (b.kind === "tree-star") {
        b.alpha += (b.targetAlpha - b.alpha) * 0.095;
        b.scaleMult += (b.targetScaleMult - b.scaleMult) * 0.095;
        const a = clamp(b.alpha, 0, 1);
        b.el.style.width = wPx + "px";
        b.el.style.height = hPx + "px";
        b.el.style.opacity = a.toFixed(3);
        b.el.style.pointerEvents = a > 0.5 ? "auto" : "none";
        b.el.style.zIndex = String(Math.round(1000 - depth * 100));
        b.el.style.transform =
          "translate3d(" + (sx - wPx * 0.5).toFixed(1) + "px," +
          (sy - hPx * 0.5).toFixed(1) + "px,0) scale(" + (persp * b.scaleMult).toFixed(3) + ")";
      } else if (b.kind === "candle") {
        // 切换至蛋糕时从糖霜面向上生长；支持真实烛火跳动、呼气随风倾斜与吹灭熄火！
        const spd = b.targetAlpha > 0.5 ? 0.068 : 0.14;
        b.alpha += (b.targetAlpha - b.alpha) * spd;
        b.growY += (b.targetGrowY - b.growY) * spd;
        const a = clamp(b.alpha, 0, 1);

        b.lastWickSx = sx;
        b.lastWickSy = sy - hPx * 0.66 * persp * b.growY;

        b.el.style.width = wPx + "px";
        b.el.style.height = hPx + "px";
        b.el.style.opacity = a.toFixed(3);
        b.el.style.pointerEvents = (currentMode === "cake" && a > 0.6) ? "auto" : "none";
        b.el.style.zIndex = String(Math.round(1000 - depth * 100));
        b.el.style.transform =
          "translate3d(" + (sx - wPx * 0.5).toFixed(1) + "px," +
          (sy - hPx * 0.94).toFixed(1) + "px,0) scale(" +
          persp.toFixed(3) + "," + (persp * b.growY).toFixed(3) + ")";

        if (b.flameEl) {
          const tgtFlame = wishState.candlesLit ? 1.0 : 0.0;
          b.flameScale += (tgtFlame - b.flameScale) * (wishState.candlesLit ? 0.16 : 0.24);
          if (b.flameScale <= 0.015) {
            b.flameEl.style.opacity = "0";
          } else {
            const wf = wishState.windForce;
            const naturalSway = Math.sin(tSec * 7.5 + bIdx * 1.9) * 4.2;
            const windLeanDeg = wf * (28.0 + Math.sin(tSec * 36.0 + bIdx) * 12.0);
            const fScaleX = b.flameScale * (0.95 + 0.06 * Math.sin(tSec * 11.0 + bIdx)) * (1.0 - wf * 0.28);
            const fScaleY = b.flameScale * (0.94 + 0.09 * Math.cos(tSec * 9.5 + bIdx * 1.3)) * (1.0 + wf * 0.34);
            b.flameEl.style.opacity = clamp(b.flameScale * (1.0 - wf * 0.22), 0, 1).toFixed(3);
            b.flameEl.style.transform =
              "rotate(" + (naturalSway + windLeanDeg).toFixed(1) + "deg) scale(" +
              fScaleX.toFixed(3) + "," + fScaleY.toFixed(3) + ")";
          }
        }
      } else {
        // 拍立得与挂件保持 100% 实心不透明（杜绝交错透底重影），挂件支持戳一戳 Q 弹双跳形变动画
        const oa = introState.ornamentAlpha;
        const popScale = oa < 0.999 ? (0.72 + 0.28 * oa) : 1.0;
        const bright = clamp(0.66 + (rot[2] + 1.6) * 0.14, 0.64, 1.02);

        let jumpY = 0;
        let bScaleX = 1.0;
        let bScaleY = 1.0;
        let bWiggle = 0.0;
        if (b.bounceStartMs > 0) {
          const bt = (now - b.bounceStartMs) * 0.001;
          if (bt < 0.70) {
            if (bt < 0.38) {
              jumpY = -Math.sin((bt / 0.38) * Math.PI) * 24 * uiScale;
            } else {
              jumpY = -Math.sin(((bt - 0.38) / 0.32) * Math.PI) * 9 * uiScale;
            }
            const env = Math.exp(-bt * 6.2);
            bScaleX = 1.0 - 0.20 * env * Math.sin(bt * 26.0);
            bScaleY = 1.0 + 0.24 * env * Math.sin(bt * 26.0);
            bWiggle = Math.sin(bt * 28.0) * 14.0 * Math.exp(-bt * 5.0);
          } else {
            b.bounceStartMs = 0;
          }
        }

        const totalDeg = (b.tiltDeg || 0) + bWiggle;
        const rotStr = totalDeg ? (" rotate(" + totalDeg.toFixed(1) + "deg)") : "";

        b.el.style.width = wPx + "px";
        b.el.style.height = hPx + "px";
        b.el.style.opacity = oa < 0.999 ? oa.toFixed(3) : "1";
        b.el.style.filter = b.kind === "polaroid" ? ("brightness(" + bright.toFixed(2) + ")") : "";
        b.el.style.pointerEvents = oa > 0.65 ? "auto" : "none";
        b.el.style.zIndex = String(Math.round(1000 - depth * 100));
        b.el.style.transform =
          "translate3d(" + (sx - wPx * 0.5).toFixed(1) + "px," +
          (sy - hPx * 0.5 + jumpY).toFixed(1) + "px,0) scale(" +
          (persp * popScale * bScaleX).toFixed(3) + "," +
          (persp * popScale * bScaleY).toFixed(3) + ")" + rotStr;
      }
    }

    updateAndDrawTrail(cosY, sinY, cosP, sinP, focal);
  }

  requestAnimationFrame(animate);
})();
