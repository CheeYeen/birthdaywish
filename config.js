/**
 * ============================================================================
 * ✨ 生日祝福星光宇宙 · 专属配置文件 (config.js)
 * ============================================================================
 * 使用方法：
 * 1. 直接用「记事本」或任意编辑器打开本文件，修改引号 "" 里的文字即可保存生效。
 * 2. 换照片只需把图片放进同目录的 `photos` 文件夹，并在下方填入路径（如 "photos/linabell.jpg"）。
 * 3. 如果某张卡片暂时没放真实图片（留空 "" 或文件不存在），网页会自动显示高颜值主题插画占位图，绝不会裂图！
 * 4. 卡片数量不限：可以自由复制增加或删减，3D 树和蛋糕会自动均匀排布。
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // ======================== 1. 主角与寄件人信息 ========================
  recipientName: "Yin Ping",              // 寿星的名字（显示在主标题和信封上）
  birthdayDateText: "DECEMBER · SPECIAL EDITION", // 主标题上方的小字日期（例如 "NOVEMBER 24, 2026"）
  envelopeDateText: "2026 · 12 · 01",     // 信封与信纸上的日期
  senderName: "An Old Friend",            // 信封落款人（显示为 "from ___"，可改成你的名字）

  // ======================== 2. 开场火漆信封与信件内容 ========================
  envelopeTopHint: "A LITTLE MAGIC, SEALED FOR YOU",
  envelopeCoverScript: "Happy Birthday · Yin Ping", // 信封正下方的手写体小字
  envelopeBottomHint: "点击小狐狸火漆开启 · OPEN YOUR LITTLE UNIVERSE",

  letterHeader: "BEST WISHES & STARDUST",
  letterTitle: "Happy Birthday,",
  // 信纸正文（每一行是一句，支持自由增减行数）
  letterLines: [
    "愿你眼里永远有星辰闪烁，",
    "身边常伴鲜花、热爱与奇遇。",
    "新的一岁，平安喜乐，所求皆所愿 ✨"
  ],
  enterUniverseBtnText: "✦ 开启你的小宇宙",

  // ======================== 3. 3D 主界面左侧祝福文案 ========================
  topLeftBrand: "✦ STAR UNIVERSE",
  topRightTagline: "A BIRTHDAY WRITTEN IN THE STARS",
  heroTitlePrefix: "Happy Birthday,",     // 主标题第一行
  heroSubtitleEn: "May your wishes find their stars.",
  heroSubtitleZh: "愿你每一步的光，都能走到想去的地方。",

  // 底部四个胶囊按钮文字
  uiLabels: {
    treeBtn: "✦ 星愿树",
    cakeBtn: "🎂 生日蛋糕",
    galaxyBtn: "☄ 漫天星河",
    randomBtn: "✦ 随机抽卡",
    musicOn: "♫ 音乐开启",
    musicOff: "♫ 音乐暂停",
    reopenLetter: "✉ 重看信件",
    wishPromptBtn: "🕯️ 闭眼许个愿 · 点此吹蜡烛",
    wishMicBlowBtn: "🌬️ 对着麦克风呼气 · 或按住吹灭",
    wishHoldBlowBtn: "🌬️ 默念心愿 · 按住或轻触吹灭蜡烛",
    wishRelightBtn: "🔥 重新点亮蜡烛",
    wishGrantedBanner: "✨ Wish Granted · 愿你岁岁皆如愿 ✨",
    gestureHintDesktop: "✦ 拖拽旋转 · 滚轮/双击穿梭星河 · 轻触树间信物与相纸皆有惊喜",
    gestureHintMobile: "✦ 滑动旋转 · 双指缩放星河 · 轻触树间信物与相纸皆有惊喜"
  },

  // ======================== 4. 背景音乐设置 ========================
  music: {
    // 默认使用内置「温柔水晶八音盒版《生日快乐》」，无需任何外部音频文件即可自动播放！
    // 如果你以后想换成自己的 mp3 歌曲，把 mp3 放进 photos 文件夹，填如 "photos/bgm.mp3" 即可覆盖内置八音盒。
    customMp3Path: "",
    volume: 0.65
  },

  // ======================== 5. 树顶 / 蛋糕顶星星人自定义抠图（可选） ========================
  // 默认已内置高精度绘本风「泡泡玛特星星人」发光顶饰（树顶抱星星款 + 蛋糕顶抱 MAKE A WISH 蜡烛款）。
  // 如需替换成你自己的透明底 PNG 抠图，填入路径即可；留空 "" 则使用内置星星人顶饰。
  customToppers: {
    treeTopperPng: "",
    cakeTopperPng: ""
  },

  // ======================== 5.5 戳一戳玩偶与礼盒 · 1.5秒星空微字俏皮话 ========================
  // 轻触星星人、琳娜贝儿或丝带礼盒时，不弹卡片，而是 Q 弹跳起 + 绽放专属火花/礼花 + 飘出 1.5 秒微光小字：
  charmWhispers: {
    charm1: "汪汪！捕捉今日份闪亮好运 ⭐",
    charm2: "咔嚓 📸 定格今日份寿星高光！",
    charm3: "裹紧小星毯，烦恼统统退散 ✨",
    charm4: "嘎嘎欢呼！新的一岁冲鸭 🐤⭐",
    charm5: "寄出一张装满星光的生日贺卡 ✉️",
    charm6: "今日份草莓：100% 莓烦恼 🍓✨",
    linabell1: "小侦探发现：今天的主角在这里 🌸🎉",
    linabell2: "放大镜认证：新岁快乐与好运翻倍 🔍✨",
    topStar: "闭上眼许个愿吧，星星都听见啦 🌟",
    // 新增球星挂饰：冥想 Haaland / 淡定 Olise / 曼城围巾 / 拜仁围巾 / 生日球票
    zen9: "🧘 冥想完毕，送你一记生日帽子戏法 ⚽",
    cool17: "🤫 一脸淡定比个手势：祝你生日快乐，世界级水准 ⚽",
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
  },

  // ======================== 6. 拍立得相纸卡槽（琳娜贝儿 / 星星人 / Haaland / Olise） ========================
  /**
   * theme 说明（决定卡片背面的 V1 绶带款式与默认占位插画）：
   * - "linabell" : 琳娜贝儿款（樱花粉×兰花紫爪印放大镜绶带 + 蝴蝶兰徽章）
   * - "twinkle"  : 泡泡玛特星星人款（暖黄×腮红橘 MAKE A WISH 绶带 + 尖帽星星人徽章）
   * - "haaland"  : 哈兰德款（曼城 26/27 天蓝渐变白边 #9 独立绶带）
   * - "olise"    : 奥利塞款（拜仁 26/27 正红暗竖纹白边 #17 独立绶带）
   */
  cards: [
    // ---- 四大喜好专属主题卡（点击树上的放大镜/星星/金球挂饰也会精准打开它们！） ----
    {
      id: "linabell-main",
      theme: "linabell",
      image: "photos/linabell.jpg",       // 把琳娜贝儿图片命名为 linabell.jpg 放进 photos 即可自动显示
      caption: "Detective of Joy 🌸",
      backText: "拿着小放大镜搜集了一整年的快乐线索——结论是：新的一岁，好运一定站在你这边 🔍🌸",
      backFooter: "LINABELL · CLUE OF JOY"
    },
    {
      id: "twinkle-main",
      theme: "twinkle",
      image: "photos/twinkle.jpg",        // 把泡泡玛特星星人图命名为 twinkle.jpg 放进 photos 即可自动显示
      caption: "Twinkle Twinkle ⭐",
      backText: "Stars can't shine without darkness. 愿每一颗小星星，都把你的愿望一一照亮 ✨",
      backFooter: "TWINKLE TWINKLE · MAKE A WISH"
    },
    {
      id: "haaland-9",
      theme: "haaland",
      image: "photos/haaland.jpg",        // 把 Haaland 照片命名为 haaland.jpg 放进 photos 即可自动显示
      caption: "Erling Haaland · #9 ⚽",
      backText: "今日暂停冥想打坐，专程送上新岁生日帽子戏法！祝你新的一岁火力全开 ⚽🧘‍♂️✨",
      backFooter: "MAN CITY 26/27 · HAALAND #9"
    },
    {
      id: "olise-17",
      theme: "olise",
      image: "photos/olise.jpg",          // 把 Olise 照片命名为 olise.jpg 放进 photos 即可自动显示
      caption: "Michael Olise · #17 ⚽",
      backText: "表面一脸淡定毫无波澜，其实祝你生日快乐这件事，必须是世界级水准 🎂⚽✨",
      backFooter: "FC BAYERN 26/27 · OLISE #17"
    },

    // ---- 第二组主题卡（照片命名为 linabell-2.jpg / twinkle-2.jpg / haaland-2.jpg / olise-2.jpg） ----
    {
      theme: "linabell",
      image: "photos/linabell-2.jpg",
      caption: "Sweet Discovery 🦊",
      backText: "今天的小侦探报告：快乐指数 100%，好运指数超标！🌸🔍",
      backFooter: "PINK STARDUST"
    },
    {
      theme: "twinkle",
      image: "photos/twinkle-2.jpg",
      caption: "Make A Wish 🕯️",
      backText: "闭上眼睛许个愿吧，树顶和蛋糕上的星星人都会帮你记住这个愿望 🌟",
      backFooter: "WISH GRANTED"
    },
    {
      theme: "haaland",
      image: "photos/haaland-2.jpg",
      caption: "Haaland · Hat-trick 🎩",
      backText: "愿你新的一岁像哈兰德在禁区里一样：机会一来，稳稳拿下 ⚽🔥",
      backFooter: "MAN CITY · GOAL MACHINE"
    },
    {
      theme: "olise",
      image: "photos/olise-2.jpg",
      caption: "Olise · Left Foot Magic 🪄",
      backText: "愿你新的一岁像奥利塞的左脚一样，轻轻一扣，就有好事发生 ⚽✨",
      backFooter: "FC BAYERN · LEFT FOOT MAGIC"
    }
  ]
};
