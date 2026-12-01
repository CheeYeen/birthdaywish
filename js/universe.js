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

  const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);

  // ==================== 1. 背景深空星点与十字星芒绘制 (#sky-canvas) ====================
  const skyCanvas = document.getElementById("sky-canvas");
  const skyCtx = skyCanvas.getContext("2d");
  let skyStars = [];

  function initSkyStars() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyCanvas.width = Math.floor(w * dpr);
    skyCanvas.height = Math.floor(h * dpr);
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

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
  }

  function drawStaticSky(w, h) {
    skyCtx.clearRect(0, 0, w, h);
    for (let i = 0; i < skyStars.length; i++) {
      const s = skyStars[i];
      skyCtx.save();
      skyCtx.globalAlpha = s.alpha;
      skyCtx.fillStyle = s.col;
      if (s.cross) {
        const cr = s.r * 3.4;
        skyCtx.translate(s.x, s.y);
        skyCtx.beginPath();
        skyCtx.moveTo(0, -cr);
        skyCtx.quadraticCurveTo(0, 0, cr, 0);
        skyCtx.quadraticCurveTo(0, 0, 0, cr);
        skyCtx.quadraticCurveTo(0, 0, -cr, 0);
        skyCtx.quadraticCurveTo(0, 0, 0, -cr);
        skyCtx.fill();
      } else {
        skyCtx.beginPath();
        skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        skyCtx.fill();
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
    const name = CFG.recipientName || "My Star";
    const ui = CFG.uiLabels || {};

    setText("env-top-hint", CFG.envelopeTopHint || "A LITTLE MAGIC, SEALED FOR YOU");
    setText("env-cover-script", CFG.envelopeCoverScript || "Happy Birthday · For You");
    setText("env-sub-from", CFG.senderName ? ("from " + CFG.senderName) : "");
    setText("env-bottom-hint", CFG.envelopeBottomHint || "OPEN YOUR LITTLE UNIVERSE");

    setText("letter-header", CFG.letterHeader || "WITH LOVE & STARDUST");
    setText("letter-title-prefix", CFG.letterTitle || "Happy Birthday,");
    setText("letter-recipient", name);
    setText("letter-date", CFG.envelopeDateText || "2026 · 12 · 01");
    setText("letter-from", "from " + (CFG.senderName || "Yours"));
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
    setText("hero-date", CFG.birthdayDateText || "DECEMBER · SPECIAL EDITION");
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

  function enterUniverse() {
    if (!envelopeOpened) return;
    elEnvelopeStage.classList.add("is-leaving");
    elUniverseStage.classList.remove("is-hidden");
    if (!universeStarted) {
      universeStarted = true;
      currentMode = "galaxy";
      applyTargetsForMode("galaxy", true);
      setTimeout(function () {
        switchMode("tree");
      }, 90);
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
    envelopeOpened = true;
    elEnvelopeWrapper.classList.add("is-opened");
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

  function populateModalCard(idx) {
    activeCardIndex = (idx + cardsData.length) % cardsData.length;
    const card = cardsData[activeCardIndex];
    const fallbackUrl = ART.getPlaceholderPhotoUrl(card.theme || "memory", activeCardIndex);

    elModalCardInner.classList.remove("is-flipped");
    elModalCaption.textContent = card.caption || "2026 · Special Memory";
    elModalBackContainer.innerHTML = ART.buildPolaroidBackHtml(card);

    if (card.image && card.image.trim() !== "") {
      elModalPhotoImg.onerror = function () {
        elModalPhotoImg.onerror = null;
        elModalPhotoImg.src = fallbackUrl;
      };
      elModalPhotoImg.src = card.image;
    } else {
      elModalPhotoImg.src = fallbackUrl;
    }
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

  function findCardIndexByTheme(themeName) {
    for (let i = 0; i < cardsData.length; i++) {
      if (cardsData[i].theme === themeName) return i;
    }
    return Math.floor(Math.random() * cardsData.length);
  }

  // ==================== 4. 樱花粉星尘滑动拖尾层 ====================
  const trailCanvas = document.getElementById("trail-canvas");
  const trailCtx = trailCanvas.getContext("2d");
  const trailParticles = [];

  function spawnTrailPoint(x, y, vx, vy) {
    if (trailParticles.length > 150) return;
    const colors = ["#ffd9ec", "#f7a4c5", "#ffe49e", "#f2bae8", "#ffffff"];
    for (let i = 0; i < 2; i++) {
      trailParticles.push({
        x: x + (Math.random() - 0.5) * 9,
        y: y + (Math.random() - 0.5) * 9,
        vx: (vx || 0) * 0.1 + (Math.random() - 0.5) * 1.0,
        vy: (vy || 0) * 0.1 + (Math.random() - 0.5) * 1.0 - 0.3,
        size: Math.random() * 3.0 + 1.4,
        isStar: Math.random() < 0.3,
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
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() * 3.8 + 1.8,
        isStar: i % 2 === 0,
        color: colors[i % colors.length],
        alpha: 1,
        decay: 0.018 + Math.random() * 0.012
      });
    }
  }

  function updateAndDrawTrail() {
    trailCtx.clearRect(0, 0, viewW, viewH);
    if (trailParticles.length === 0) return;

    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.012;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        trailParticles.splice(i, 1);
        continue;
      }

      trailCtx.save();
      trailCtx.globalAlpha = p.alpha;
      trailCtx.fillStyle = p.color;
      trailCtx.shadowColor = p.color;
      trailCtx.shadowBlur = 10;

      if (p.isStar) {
        const r = p.size * 1.9;
        trailCtx.translate(p.x, p.y);
        trailCtx.beginPath();
        trailCtx.moveTo(0, -r);
        trailCtx.quadraticCurveTo(0, 0, r, 0);
        trailCtx.quadraticCurveTo(0, 0, 0, r);
        trailCtx.quadraticCurveTo(0, 0, -r, 0);
        trailCtx.quadraticCurveTo(0, 0, 0, -r);
        trailCtx.fill();
      } else {
        trailCtx.beginPath();
        trailCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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
      }

      // ---------- B. 🎂 三层星光生日蛋糕形态 (1:1 对齐手机端蛋糕定稿图) ----------
      if (i < bodyEnd) {
        const cu = i / bodyEnd;
        if (cu < 0.80) {
          // 三层清晰闪耀圆柱蛋糕体 + 高密度亮边顶环
          const nt = cu / 0.80;
          let minY, maxY, rad;
          if (nt < 0.45) {
            minY = -1.52; maxY = -0.78; rad = 1.38; // 底层大蛋糕
          } else if (nt < 0.77) {
            minY = -0.78; maxY = -0.10; rad = 0.98; // 中层香槟金蛋糕
          } else {
            minY = -0.10; maxY =  0.52; rad = 0.64; // 顶层许愿蛋糕
          }

          const ang = Math.random() * Math.PI * 2;
          const rimRoll = Math.random();
          if (rimRoll < 0.34) {
            // 每一层上沿与下沿的高亮珍珠奶油圈（勾勒出超清晰的三层立体蛋糕轮廓！）
            const onBottomRim = rimRoll < 0.08;
            const ry = onBottomRim ? minY : maxY;
            cakePos[i3] = Math.cos(ang) * (rad + gaussRand() * 0.02);
            cakePos[i3 + 1] = ry + gaussRand() * 0.018;
            cakePos[i3 + 2] = Math.sin(ang) * (rad + gaussRand() * 0.02);
          } else if (rimRoll < 0.50) {
            // 每层水平顶面铺满星光糖霜
            const rr = rad * Math.sqrt(Math.random());
            cakePos[i3] = Math.cos(ang) * rr;
            cakePos[i3 + 1] = maxY + gaussRand() * 0.015;
            cakePos[i3 + 2] = Math.sin(ang) * rr;
          } else {
            // 圆柱侧壁饱满星尘
            const rr = rad * (0.93 + Math.random() * 0.08);
            const py = minY + Math.random() * (maxY - minY);
            cakePos[i3] = Math.cos(ang) * rr;
            cakePos[i3 + 1] = py;
            cakePos[i3 + 2] = Math.sin(ang) * rr;
          }
        } else {
          // 斜向环绕三层蛋糕的樱花粉发光丝带轨道（完全复刻定稿图 3！）
          const ang = Math.random() * Math.PI * 2;
          const orbitR = 1.98 + gaussRand() * 0.055;
          const ox = Math.cos(ang) * orbitR;
          const oz = Math.sin(ang) * orbitR;
          const tilt = 0.36;
          cakePos[i3] = ox;
          cakePos[i3 + 1] = -0.28 + ox * Math.sin(tilt) + gaussRand() * 0.025;
          cakePos[i3 + 2] = oz * Math.cos(tilt);
        }
      } else {
        // 蛋糕底盘同心星河光环
        const ringRadii = [1.48, 1.84, 2.22];
        const band = i % 3;
        const baseR = ringRadii[band] + gaussRand() * 0.09;
        const ang = Math.random() * Math.PI * 2;
        cakePos[i3] = Math.cos(ang) * baseR;
        cakePos[i3 + 1] = -1.58 + gaussRand() * 0.022;
        cakePos[i3 + 2] = Math.sin(ang) * baseR;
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
      openCardModal(findCardIndexByTheme("twinkle"));
    }
  };
  billboards.push(treeStarItem);

  // 6.1B 独立 3D 生日蛋糕蜡烛组（中心红白斜纹星火主蜡烛 + 4 根环绕蛋糕二层的纤细发光蜡烛，切换蛋糕时缓缓向上生长点亮！）
  const candleItems = [];
  const candleSpecs = [
    { isMain: true,  w: 54, h: 102, cx: 0, cz: 0, activeY: 0.85, hiddenY: 0.38 },
    { isMain: false, w: 26, h: 64,  cx:  0.80, cz:  0.00, activeY: 0.10, hiddenY: -0.24 },
    { isMain: false, w: 26, h: 64,  cx: -0.80, cz:  0.00, activeY: 0.10, hiddenY: -0.24 },
    { isMain: false, w: 26, h: 64,  cx:  0.00, cz:  0.80, activeY: 0.10, hiddenY: -0.24 },
    { isMain: false, w: 26, h: 64,  cx:  0.00, cz: -0.80, activeY: 0.10, hiddenY: -0.24 }
  ];

  candleSpecs.forEach(function (cs) {
    const cel = document.createElement("div");
    cel.className = "bb-item bb-candle";
    const cimg = document.createElement("img");
    cimg.src = cs.isMain ? ART.getMainStripedCandleUrl() : ART.getSideSlenderCandleUrl();
    cimg.alt = "Birthday Candle";
    cel.appendChild(cimg);
    bbLayer.appendChild(cel);

    const cItem = {
      kind: "candle",
      isMain: cs.isMain,
      el: cel,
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
      galaxy: [cs.cx, cs.hiddenY, cs.cz]
    };
    candleItems.push(cItem);
    billboards.push(cItem);
  });

  // 6.2 精致比例的 3D 挂饰：6 只小巧可爱的毛绒星星人挂件 + 放大镜🔍 + 蝴蝶兰🌸 + 圆形金球⚽ + 5 只底层丝带礼盒🎁
  const ornamentSpecs = [
    { type: "charm1",    w: 44, h: 56, themeTarget: "twinkle",  title: "星星人 · 斑点小狗款" },
    { type: "charm2",    w: 44, h: 56, themeTarget: "twinkle",  title: "星星人 · 蓝莓小相机款" },
    { type: "charm3",    w: 44, h: 55, themeTarget: "twinkle",  title: "星星人 · 卷发星星毯款" },
    { type: "charm4",    w: 44, h: 55, themeTarget: "twinkle",  title: "星星人 · 小黄鸭欢呼款" },
    { type: "charm5",    w: 45, h: 55, themeTarget: "twinkle",  title: "星星人 · 太阳花情书款" },
    { type: "charm6",    w: 43, h: 55, themeTarget: "twinkle",  title: "星星人 · 红草莓甜心款" },
    { type: "magnifier", w: 42, h: 50, themeTarget: "linabell", title: "琳娜贝儿侦探放大镜" },
    { type: "magnifier", w: 40, h: 48, themeTarget: "linabell", title: "琳娜贝儿侦探放大镜" },
    { type: "soccer",    w: 40, h: 40, themeTarget: "haaland",  title: "Haaland #9 金球彩蛋" },
    { type: "soccer",    w: 40, h: 40, themeTarget: "olise",    title: "Olise #17 金球彩蛋" },
    { type: "orchid",    w: 38, h: 35, themeTarget: "linabell", title: "粉紫小蝴蝶兰" },
    { type: "orchid",    w: 36, h: 33, themeTarget: "linabell", title: "粉紫小蝴蝶兰" },
    { type: "orchid",    w: 38, h: 35, themeTarget: "linabell", title: "粉紫小蝴蝶兰" },
    { type: "gift",      w: 46, h: 44, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 0 },
    { type: "gift",      w: 44, h: 42, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 1 },
    { type: "gift",      w: 46, h: 44, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 2 },
    { type: "gift",      w: 44, h: 42, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 3 },
    { type: "gift",      w: 46, h: 44, themeTarget: "random",   title: "丝带惊喜礼盒", giftIdx: 4 }
  ];

  const hangingCount = ornamentSpecs.filter(function (s) { return s.type !== "gift"; }).length;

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
      // 所有丝带礼盒在「星愿树」和「生日蛋糕」模式下都稳稳摆放在最底层星光圆盘边缘！
      const gAng = (spec.giftIdx / 5) * Math.PI * 2 + 0.35;
      const tr = 1.50 + (spec.giftIdx % 2) * 0.14;
      tx = Math.cos(gAng) * tr;
      ty = -1.52;
      tz = Math.sin(gAng) * tr;

      const cr = 1.50 + (spec.giftIdx % 2) * 0.12;
      cx = Math.cos(gAng) * cr;
      cy = -1.44;
      cz = Math.sin(gAng) * cr;
    } else {
      const frac = (idx + 0.5) / hangingCount;
      // 限制树挂最高点 <= 0.92，避开树顶星
      ty = -1.22 + frac * 2.12;
      const norm = (ty + 1.58) / 3.06;
      const tr = (1.0 - Math.pow(Math.max(0, norm), 0.90)) * 1.46 + 0.14;
      const tang = idx * 2.39996 + 1.18;
      tx = Math.cos(tang) * tr;
      tz = Math.sin(tang) * tr;

      // 蛋糕模式挂件严格分布在中下两层 (-1.26 ~ -0.52)，俯视投影绝不碰到顶层蜡烛！
      const cAng = (idx / hangingCount) * Math.PI * 2 + 0.45;
      const onLowerRing = (idx % 2 === 0);
      const cR = onLowerRing ? 1.88 : 1.12;
      cx = Math.cos(cAng) * cR;
      cz = Math.sin(cAng) * cR;
      cy = onLowerRing ? (-0.92 + cx * 0.08) : -0.54;
    }

    const gAngAll = idx * 1.95;
    const gR = 1.85 + (idx % 4) * 0.72;

    billboards.push({
      kind: "ornament",
      el: el,
      wPx: spec.w,
      hPx: spec.h,
      tiltDeg: spec.type === "gift" ? (((spec.giftIdx % 3) - 1) * 3) : (((idx % 5) - 2) * 4),
      cur: [Math.cos(gAngAll) * gR, (idx % 5 - 2) * 0.52, Math.sin(gAngAll) * gR],
      tgt: [tx, ty, tz],
      tree: [tx, ty, tz],
      cake: [cx, cy, cz],
      galaxy: [Math.cos(gAngAll) * gR, ((idx % 5) - 2) * 0.58, Math.sin(gAngAll) * gR],
      onClick: function () {
        if (spec.themeTarget === "random") {
          openCardModal(Math.floor(Math.random() * cardsData.length));
        } else {
          openCardModal(findCardIndexByTheme(spec.themeTarget));
        }
      }
    });
  });

  // 6.3 暖调胶片质感拍立得相纸挂件（严格控制三维高度，手机竖屏绝不穿过顶层蜡烛与树顶星！）
  cardsData.forEach(function (card, idx) {
    const el = document.createElement("div");
    el.className = "bb-item bb-polaroid";

    const photoBox = document.createElement("div");
    photoBox.className = "bb-polaroid-photo";

    const img = document.createElement("img");
    const fallback = ART.getPlaceholderPhotoUrl(card.theme || "memory", idx);
    if (card.image && card.image.trim() !== "") {
      img.onerror = function () {
        img.onerror = null;
        img.src = fallback;
      };
      img.src = card.image;
    } else {
      img.src = fallback;
    }
    img.alt = card.caption || "Memory";

    const magBadge = document.createElement("span");
    magBadge.className = "bb-polaroid-magnifier";
    magBadge.textContent = "🔍";

    photoBox.appendChild(img);
    photoBox.appendChild(magBadge);
    el.appendChild(photoBox);
    bbLayer.appendChild(el);

    const total = cardsData.length;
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
        openCardModal(idx);
      }
    });
  });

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

  function switchMode(mode) {
    if (mode !== "tree" && mode !== "cake" && mode !== "galaxy") return;
    currentMode = mode;
    if (mode === "tree" || mode === "cake") {
      lastSculptedMode = mode;
      targetCamDist = 5.45;
    } else {
      targetCamDist = 4.35;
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

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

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
  let posBuffer, colBuffer, sizeBuffer, phaseBuffer, brightBuffer;
  let aPosLoc, aColLoc, aSizeLoc, aPhaseLoc, aBrightLoc;
  let uViewSizeLoc, uCenterLoc, uFocalLoc, uCamDistLoc, uTimeLoc, uDprLoc;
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

      uniform vec2 uViewSize;
      uniform vec2 uCenter;
      uniform float uFocal;
      uniform float uCamDist;
      uniform float uTime;
      uniform float uDpr;

      varying vec3 vCol;
      varying float vAlpha;
      varying float vIsBokeh;

      void main() {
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
        gl_PointSize = clamp(aSize * perspScale * uDpr * (0.88 + 0.24 * twinkle), 2.2 * uDpr, 38.0 * uDpr);

        vCol = aCol;
        vIsBokeh = step(11.0, aSize);
        vAlpha = twinkle * aBright * clamp(5.8 / depth, 0.28, 1.15);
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

    uViewSizeLoc = gl.getUniformLocation(glProgram, "uViewSize");
    uCenterLoc = gl.getUniformLocation(glProgram, "uCenter");
    uFocalLoc = gl.getUniformLocation(glProgram, "uFocal");
    uCamDistLoc = gl.getUniformLocation(glProgram, "uCamDist");
    uTimeLoc = gl.getUniformLocation(glProgram, "uTime");
    uDprLoc = gl.getUniformLocation(glProgram, "uDpr");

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
  }

  initWebGL();

  const worldPos = new Float32Array(PARTICLE_COUNT * 3);

  let smoothCenterX = viewW * 0.70;
  let smoothCenterY = viewH * 0.54;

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

    if (!isDragging) {
      yaw += velYaw + 0.0022;
      pitch = clamp(pitch + velPitch, -0.18, 0.52);
      velYaw *= 0.93;
      velPitch *= 0.91;
    }

    camDist += (targetCamDist - camDist) * 0.085;

    // 精准对齐预览图的右置黄金分割点 (70.5% 宽度) 与手机竖屏居中点 (50% 宽度)
    const isDesktop = viewW >= 900;
    const desiredCenterX = isDesktop
      ? (currentMode === "galaxy" ? viewW * 0.54 : viewW * 0.705)
      : viewW * 0.50;
    const desiredCenterY = isDesktop
      ? (currentMode === "cake" ? viewH * 0.57 : viewH * 0.545)
      : (currentMode === "cake" ? viewH * 0.59 : viewH * 0.565);

    smoothCenterX += (desiredCenterX - smoothCenterX) * 0.08;
    smoothCenterY += (desiredCenterY - smoothCenterY) * 0.08;

    const minDim = Math.min(viewW, viewH);
    const focal = isDesktop ? (minDim * 0.95) : (minDim * 1.05);

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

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

      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
    } else if (ctx2dFallback) {
      ctx2dFallback.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2dFallback.clearRect(0, 0, viewW, viewH);
      ctx2dFallback.globalCompositeOperation = "lighter";
      for (let i = 0; i < PARTICLE_COUNT; i += 3) {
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
      const tilt = b.tiltDeg ? (" rotate(" + b.tiltDeg + "deg)") : "";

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
        // 切换至蛋糕时稍微延迟一拍等粒子聚拢，再从蛋糕面缓缓向上伸展点亮；切走时迅速柔和收起
        const spd = b.targetAlpha > 0.5 ? 0.068 : 0.14;
        b.alpha += (b.targetAlpha - b.alpha) * spd;
        b.growY += (b.targetGrowY - b.growY) * spd;
        const a = clamp(b.alpha, 0, 1);
        const flicker = 0.96 + 0.04 * Math.sin(tSec * 9.0 + bIdx * 2.1);
        b.el.style.width = wPx + "px";
        b.el.style.height = hPx + "px";
        b.el.style.opacity = a.toFixed(3);
        b.el.style.pointerEvents = "none";
        b.el.style.zIndex = String(Math.round(1000 - depth * 100));
        b.el.style.transform =
          "translate3d(" + (sx - wPx * 0.5).toFixed(1) + "px," +
          (sy - hPx * 0.85).toFixed(1) + "px,0) scale(" +
          (persp * flicker).toFixed(3) + "," + (persp * b.growY * flicker).toFixed(3) + ")";
      } else {
        // 拍立得与挂件保持 100% 实心不透明（杜绝交错透底重影），仅用明暗度表现前后 3D 纵深
        const bright = clamp(0.66 + (rot[2] + 1.6) * 0.14, 0.64, 1.02);
        b.el.style.width = wPx + "px";
        b.el.style.height = hPx + "px";
        b.el.style.opacity = "1";
        b.el.style.filter = b.kind === "polaroid" ? ("brightness(" + bright.toFixed(2) + ")") : "";
        b.el.style.pointerEvents = "auto";
        b.el.style.zIndex = String(Math.round(1000 - depth * 100));
        b.el.style.transform =
          "translate3d(" + (sx - wPx * 0.5).toFixed(1) + "px," +
          (sy - hPx * 0.5).toFixed(1) + "px,0) scale(" + persp.toFixed(3) + ")" + tilt;
      }
    }

    updateAndDrawTrail();
  }

  requestAnimationFrame(animate);
})();
