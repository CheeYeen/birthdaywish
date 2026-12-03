/**
 * ============================================================================
 * 🎨 高清 3D 透明素材映射与暖调胶片占位图渲染器 V2 (js/illustrations.js)
 * - 树顶星星人、蛋糕顶抱蜡烛星星人、玫瑰金蝴蝶结放大镜、小兰花、礼盒、金球全部直接使用定稿图抠取的高清 3D 透明 PNG！
 * - 默认拍立得占位图升级为柔和暖金逆光散景胶片质感（+ 定稿图梦幻粉金星云图），告别扁平卡通色块
 * ============================================================================
 */

window.UniverseArt = (function () {
  const cache = {};

  function getTreeTopperUrl() {
    return "assets/topper-star.png";
  }

  // 拆分「烛身 + 烛芯」与「独立动态烛火」，支持吹气摇曳、熄灭轻烟与重燃特效！
  function getMainCandleBodyUrl() {
    if (cache.mainCandleBody) return cache.mainCandleBody;
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 300;
    const ctx = c.getContext("2d");

    // 焦糖深棕烛芯
    ctx.strokeStyle = "#4d2f20";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(80, 99);
    ctx.lineTo(80, 81);
    ctx.stroke();

    // 烛芯顶端微红余烬小点
    ctx.fillStyle = "#8c4a32";
    ctx.beginPath();
    ctx.arc(80, 81, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // 红白斜纹圆柱烛身
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(60, 104);
    ctx.quadraticCurveTo(80, 96, 100, 104);
    ctx.lineTo(100, 276);
    ctx.quadraticCurveTo(80, 286, 60, 276);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = "#fff7ee";
    ctx.fillRect(56, 94, 48, 196);

    ctx.fillStyle = "#d9434e";
    for (let sy = 70; sy < 300; sy += 30) {
      ctx.beginPath();
      ctx.moveTo(54, sy);
      ctx.lineTo(106, sy - 20);
      ctx.lineTo(106, sy - 6);
      ctx.lineTo(54, sy + 14);
      ctx.closePath();
      ctx.fill();
    }

    // 立体圆柱光影
    const shade = ctx.createLinearGradient(60, 0, 100, 0);
    shade.addColorStop(0, "rgba(90, 28, 36, 0.24)");
    shade.addColorStop(0.35, "rgba(255, 255, 255, 0.35)");
    shade.addColorStop(1, "rgba(70, 20, 28, 0.32)");
    ctx.fillStyle = shade;
    ctx.fillRect(58, 94, 44, 196);
    ctx.restore();

    cache.mainCandleBody = c.toDataURL("image/png");
    return cache.mainCandleBody;
  }

  function getMainCandleFlameUrl() {
    if (cache.mainCandleFlame) return cache.mainCandleFlame;
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 300;
    const ctx = c.getContext("2d");

    // 顶端柔和暖金星火光晕
    const glow = ctx.createRadialGradient(80, 62, 4, 80, 62, 62);
    glow.addColorStop(0, "rgba(255, 248, 200, 0.96)");
    glow.addColorStop(0.45, "rgba(255, 208, 102, 0.46)");
    glow.addColorStop(1, "rgba(255, 180, 80, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(80, 62, 62, 0, Math.PI * 2);
    ctx.fill();

    // 顶端圆润立体发光五角星烛火
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 25 : 12;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = 80 + Math.cos(a) * r;
      const y = 62 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const starGrad = ctx.createRadialGradient(80, 60, 2, 80, 62, 26);
    starGrad.addColorStop(0, "#ffffff");
    starGrad.addColorStop(0.5, "#ffe57f");
    starGrad.addColorStop(1, "#f0a830");
    ctx.fillStyle = starGrad;
    ctx.fill();
    ctx.restore();

    cache.mainCandleFlame = c.toDataURL("image/png");
    return cache.mainCandleFlame;
  }

  function getSideCandleBodyUrl() {
    if (cache.sideCandleBody) return cache.sideCandleBody;
    const c = document.createElement("canvas");
    c.width = 90;
    c.height = 220;
    const ctx = c.getContext("2d");

    // 细烛芯
    ctx.strokeStyle = "#523322";
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(45, 67);
    ctx.lineTo(45, 57);
    ctx.stroke();

    // 纤细香槟粉白烛身
    const bodyG = ctx.createLinearGradient(39, 0, 51, 0);
    bodyG.addColorStop(0, "#e6c9c2");
    bodyG.addColorStop(0.45, "#fffaf5");
    bodyG.addColorStop(1, "#d8b4ad");
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(40, 66);
    ctx.lineTo(50, 66);
    ctx.lineTo(50, 198);
    ctx.quadraticCurveTo(45, 203, 40, 198);
    ctx.closePath();
    ctx.fill();

    cache.sideCandleBody = c.toDataURL("image/png");
    return cache.sideCandleBody;
  }

  function getSideCandleFlameUrl() {
    if (cache.sideCandleFlame) return cache.sideCandleFlame;
    const c = document.createElement("canvas");
    c.width = 90;
    c.height = 220;
    const ctx = c.getContext("2d");

    // 温暖水滴烛火光晕
    const glow = ctx.createRadialGradient(45, 46, 2, 45, 46, 38);
    glow.addColorStop(0, "rgba(255, 252, 220, 0.96)");
    glow.addColorStop(0.45, "rgba(255, 206, 112, 0.46)");
    glow.addColorStop(1, "rgba(255, 175, 80, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(45, 46, 38, 0, Math.PI * 2);
    ctx.fill();

    // 烛火水滴芯
    ctx.beginPath();
    ctx.moveTo(45, 24);
    ctx.quadraticCurveTo(55, 44, 45, 59);
    ctx.quadraticCurveTo(35, 44, 45, 24);
    ctx.closePath();
    const fg = ctx.createLinearGradient(45, 24, 45, 59);
    fg.addColorStop(0, "#ffffff");
    fg.addColorStop(0.6, "#ffe27a");
    fg.addColorStop(1, "#f59e36");
    ctx.fillStyle = fg;
    ctx.fill();

    cache.sideCandleFlame = c.toDataURL("image/png");
    return cache.sideCandleFlame;
  }

  function getMainStripedCandleUrl() {
    return getMainCandleBodyUrl();
  }

  function getSideSlenderCandleUrl() {
    return getSideCandleBodyUrl();
  }

  function getOrnamentUrl(kind) {
    const map = {
      charm1: "assets/twinkle-charm-1.png",
      charm2: "assets/twinkle-charm-2.png",
      charm3: "assets/twinkle-charm-3.png",
      charm4: "assets/twinkle-charm-4.png",
      charm5: "assets/twinkle-charm-5.png",
      charm6: "assets/twinkle-charm-6.png",
      linabell1: "assets/linabell-1.png",
      linabell2: "assets/linabell-2.png",
      jersey9: "assets/jersey-city-9.png",
      jersey17: "assets/jersey-bayern-17.png",
      zen9: "assets/orn-haaland-zen.png",
      cool17: "assets/orn-olise-cool.png",
      scarfCity: "assets/orn-city-scarf.png",
      scarfBayern: "assets/orn-bayern-scarf.png",
      ticket: "assets/orn-birthday-ticket.png",
      gift: "assets/orn-gift.png"
    };
    return map[kind] || "assets/orn-gift.png";
  }

  // 生成具有预览图那种「暖调夕阳逆光柔焦胶片感 / 梦幻星云粉云感」的高颜值默认相纸图
  function getPlaceholderPhotoUrl(theme, index) {
    // 第一张和偶数回忆卡优先混入定稿图提取的粉金星云唯美实景画作
    if (index === 0 || (theme === "memory" && index % 3 === 0)) {
      return "assets/mem-cloud.jpg";
    }

    const key = "film_" + theme + "_" + (index || 0);
    if (cache[key]) return cache[key];

    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 360;
    const ctx = c.getContext("2d");

    // 预览图拍立得同款暖琥珀/蜜桃粉/暮色金柔焦摄影底色
    const presets = {
      linabell: ["#fce4ec", "#e89bb8", "#7a3b58", "#ffdbe9"],
      twinkle:  ["#fff1c2", "#e4a256", "#3d241c", "#ffe699"],
      haaland:  ["#d9efff", "#6cabdd", "#152c47", "#ffffff"],
      olise:    ["#ffd9df", "#c8233c", "#380b14", "#ffe49e"]
    };
    const memSets = [
      ["#ffefd6", "#d9946c", "#3b2119", "#ffe6b8"],
      ["#fde2ea", "#c97d96", "#331b26", "#ffd9e8"],
      ["#fff3db", "#c79265", "#2d1d18", "#ffebb5"],
      ["#f5dff0", "#9e6b9c", "#24162b", "#f7d4f0"]
    ];

    const pal = presets[theme] || memSets[(index || 0) % memSets.length];

    // 逆光柔和渐变
    const bg = ctx.createRadialGradient(165, 115, 18, 180, 195, 275);
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(0.46, pal[1]);
    bg.addColorStop(1, pal[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 360, 360);

    // 模拟相机大光圈柔和散景光斑 (Bokeh)
    const seed = (index || 1) * 37 + theme.length * 13;
    for (let i = 0; i < 18; i++) {
      const bx = ((seed * (i + 3) * 29) % 320) + 20;
      const by = ((seed * (i + 7) * 43) % 310) + 25;
      const br = 14 + ((i * 19) % 44);
      const rg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      rg.addColorStop(0, "rgba(255, 250, 240, 0.34)");
      rg.addColorStop(0.6, "rgba(255, 232, 210, 0.12)");
      rg.addColorStop(1, "rgba(255, 232, 210, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // 远景柔和剪影层次（让缩略拍立得远看就像真实的暖阳生活照！）
    ctx.fillStyle = "rgba(32, 16, 20, 0.32)";
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.lineTo(0, 268);
    ctx.quadraticCurveTo(95, 242, 185, 266);
    ctx.quadraticCurveTo(275, 286, 360, 252);
    ctx.lineTo(360, 360);
    ctx.closePath();
    ctx.fill();

    // 温暖夕阳逆光主光晕
    const flare = ctx.createRadialGradient(180, 145, 4, 180, 145, 95);
    flare.addColorStop(0, "rgba(255, 252, 242, 0.72)");
    flare.addColorStop(0.5, "rgba(255, 224, 186, 0.22)");
    flare.addColorStop(1, "rgba(255, 224, 186, 0)");
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(180, 145, 95, 0, Math.PI * 2);
    ctx.fill();

    // 主题微缩精致暗印（仅点开大图仔细看时可见，缩略图保持纯净胶片美感）
    ctx.fillStyle = "rgba(255, 250, 245, 0.78)";
    ctx.font = "italic 17px Georgia, serif";
    ctx.textAlign = "center";
    if (theme === "haaland") {
      ctx.font = "bold 46px Georgia, serif";
      ctx.fillText("#9", 180, 195);
    } else if (theme === "olise") {
      ctx.font = "bold 44px Georgia, serif";
      ctx.fillText("#17", 180, 195);
    }

    // 复古胶片四角微暗角
    const vig = ctx.createRadialGradient(180, 180, 110, 180, 180, 255);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(18,8,14,0.38)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 360, 360);

    cache[key] = c.toDataURL("image/jpeg", 0.9);
    return cache[key];
  }

  // ==================== V1 绶带家族拍立得背面 HTML ====================
  function buildPolaroidBackHtml(card) {
    const theme = card.theme || "memory";
    const quote = card.backText || "Happy Birthday ✨";
    const footer = card.backFooter || "WRITTEN IN THE STARS";

    if (theme === "linabell") {
      return `
        <div class="v1-outer-frame" style="border: 1.5px solid #dfb6b2;">
          <div class="v1-inner-frame" style="border: 1px solid #ead0cd;">
            <div class="v1-ribbon-wrap">
              <div class="v1-ribbon ribbon-linabell">
                <div class="v1-ribbon-inner" style="border: 1px solid rgba(255,255,255,0.88);">
                  <svg width="30" height="28" viewBox="0 0 28 24" fill="none">
                    <circle cx="9" cy="14" r="3.4" fill="#fff"/>
                    <circle cx="5.5" cy="9" r="1.7" fill="#fff"/>
                    <circle cx="9" cy="7.8" r="1.7" fill="#fff"/>
                    <circle cx="12.5" cy="9" r="1.7" fill="#fff"/>
                    <circle cx="19.5" cy="11.5" r="4.2" stroke="#fff" stroke-width="1.8"/>
                    <line x1="22.5" y1="14.5" x2="26" y2="18" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;color:#d17fa2;margin-top:6px;">
              <span>✦</span>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="8" r="4.2" fill="#e79ec0"/>
                <circle cx="7.8" cy="13" r="4.2" fill="#eab0d5"/>
                <circle cx="16.2" cy="13" r="4.2" fill="#eab0d5"/>
                <circle cx="12" cy="12" r="2.2" fill="#f7d97e"/>
              </svg>
              <span>✦</span>
            </div>
            <p class="v1-back-quote">“${escapeHtml(quote)}”</p>
            <span class="v1-back-footer">${escapeHtml(footer)}</span>
          </div>
        </div>`;
    }

    if (theme === "twinkle") {
      return `
        <div class="v1-outer-frame" style="border: 1.5px solid #dfc184;">
          <div class="v1-inner-frame" style="border: 1px dashed #e2c992;">
            <div class="v1-ribbon-wrap">
              <div class="v1-ribbon ribbon-twinkle">
                <div class="v1-ribbon-inner" style="border: 1px solid rgba(255,255,255,0.92); color:#5c3910;">
                  <span style="font-size:10px;font-weight:700;line-height:1.15;">MAKE A</span>
                  <span style="font-size:11px;font-weight:700;line-height:1.15;">WISH ★</span>
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;color:#dba638;margin-top:6px;">
              <span>✦</span>
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                <polygon points="14,2 15.5,6 19.5,6 16.2,8.5 17.5,12.5 14,10 10.5,12.5 11.8,8.5 8.5,6 12.5,6" fill="#f4BE37"/>
                <path d="M14 9 C9 14, 6 19, 7 24 C8 26, 20 26, 21 24 C22 19, 19 14, 14 9 Z" fill="#f7cd52"/>
                <circle cx="11" cy="21" r="2.2" fill="#eb7a59"/>
                <circle cx="17" cy="21" r="2.2" fill="#eb7a59"/>
              </svg>
              <span>✦</span>
            </div>
            <p class="v1-back-quote">“${escapeHtml(quote)}”</p>
            <span class="v1-back-footer">${escapeHtml(footer)}</span>
          </div>
        </div>`;
    }

    if (theme === "haaland" || theme === "olise" || theme === "football") {
      // 每位球员只用自己球队的配色：Haaland = 曼城天蓝 #9；Olise = 拜仁正红 #17
      const isCity = theme !== "olise";
      const pal = isCity
        ? {
            outer: "#9cc6e8", inner: "#c6e0f4",
            ribbonCls: "ribbon-city-2627", num: "#9",
            numStyle: "color:#173f66;text-shadow:0 1px 0 rgba(255,255,255,0.9);",
            stars: "#6cabdd", accent: "#1c3f6e", ballFill: "#eaf4fc",
            quote: "#22384f", footer: "#4a7fae"
          }
        : {
            outer: "#e4a0aa", inner: "#f0c8ce",
            ribbonCls: "ribbon-bayern-2627", num: "#17",
            numStyle: "color:#ffffff;text-shadow:0 1px 1px rgba(90,0,16,0.35);",
            stars: "#dc052d", accent: "#b0021f", ballFill: "#fff0f2",
            quote: "#4a1f28", footer: "#b4243c"
          };
      return `
        <div class="v1-outer-frame" style="border: 1.5px solid ${pal.outer};">
          <div class="v1-inner-frame" style="border: 1px solid ${pal.inner};">
            <div class="v1-ribbon-wrap">
              <div class="v1-ribbon ${pal.ribbonCls} ribbon-is-solo">
                <div class="v1-ribbon-inner" style="border: 1.2px solid #ffffff;">
                  <span class="serif-font" style="font-weight:700;font-size:18px;${pal.numStyle}">${pal.num}</span>
                </div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;margin-top:4px;">
              <span style="font-size:10px;letter-spacing:3px;color:${pal.stars};margin-bottom:3px;">★★★★★</span>
              <div style="display:flex;align-items:center;gap:6px;color:${pal.stars};">
                <span style="font-size:11px;">★</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9.5" stroke="${pal.accent}" stroke-width="1.6" fill="${pal.ballFill}"/>
                  <polygon points="12,7.5 15.2,9.8 14,13.6 10,13.6 8.8,9.8" fill="${pal.accent}"/>
                </svg>
                <span style="font-size:11px;">★</span>
              </div>
            </div>
            <p class="v1-back-quote" style="color:${pal.quote};">“${escapeHtml(quote)}”</p>
            <span class="v1-back-footer" style="color:${pal.footer};">${escapeHtml(footer)}</span>
          </div>
        </div>`;
    }

    return `
      <div class="v1-outer-frame" style="border: 1.5px solid #dcc3a1;">
        <div class="v1-inner-frame" style="border: 1px solid #ead8be; padding-top: 48px;">
          <div style="position:absolute;top:12px;right:14px;width:36px;height:42px;border:1px dashed #d69ab1;border-radius:2px;display:flex;align-items:center;justify-content:center;color:#d69ab1;font-size:15px;">
            ✦
          </div>
          <div style="color:#d4a876;font-size:13px;letter-spacing:6px;">✦ · ✦</div>
          <p class="v1-back-quote">“${escapeHtml(quote)}”</p>
          <span class="v1-back-footer">${escapeHtml(footer)}</span>
        </div>
      </div>`;
  }

  function escapeHtml(str) {
    return String(str)
      .split("&").join("&amp;")
      .split("<").join("&lt;")
      .split(">").join("&gt;")
      .split('"').join("&quot;");
  }

  return {
    getTreeTopperUrl: getTreeTopperUrl,
    getMainCandleBodyUrl: getMainCandleBodyUrl,
    getMainCandleFlameUrl: getMainCandleFlameUrl,
    getSideCandleBodyUrl: getSideCandleBodyUrl,
    getSideCandleFlameUrl: getSideCandleFlameUrl,
    getMainStripedCandleUrl: getMainStripedCandleUrl,
    getSideSlenderCandleUrl: getSideSlenderCandleUrl,
    getOrnamentUrl: getOrnamentUrl,
    getPlaceholderPhotoUrl: getPlaceholderPhotoUrl,
    buildPolaroidBackHtml: buildPolaroidBackHtml
  };
})();
