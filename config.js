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
  birthdayDateText: "DECEMBER 9, 2026",   // 主标题上方的小字日期（例如 "NOVEMBER 24, 2026"）
  envelopeDateText: "2026 · 12 · 09",     // 信封与信纸上的日期
  senderName: "a friend",                 // 信封落款人（显示为 "from ___"，可改成你的名字）
  photoVersion: "20261203l",              // 每次替换同名照片后改一下这里的字符，手机就无需手动清缓存！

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
    volume: 0.95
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
    // ==================== A. 挂在树上/蛋糕上的 8 张拍立得相纸 ====================
    // （琳娜贝儿 ×3 + 星星人 ×3 + Haaland 拍立得 ×1 + Olise 拍立得 ×1）
    {
      id: "linabell-main",
      theme: "linabell",
      image: "photos/linabell.PNG",
      caption: "Detective of Joy 🌸",
      backText: "拿着小放大镜搜集了一整年的快乐线索——结论是：新的一岁，好运一定站在你这边 🔍🌸",
      backFooter: "LINABELL · CLUE OF JOY"
    },
    {
      id: "twinkle-main",
      theme: "twinkle",
      image: "photos/twinkle.PNG",
      caption: "Twinkle Twinkle ⭐",
      backText: "Stars can't shine without darkness. 愿每一颗小星星，都把你的愿望一一照亮 ✨",
      backFooter: "TWINKLE TWINKLE · MAKE A WISH"
    },
    {
      id: "haaland-polaroid",
      theme: "haaland",
      image: "photos/haaland-3.PNG",      // 树上拍立得：haaland-3.png
      caption: "Haaland · Goal Machine ⚽",
      backText: "愿你新的一岁像哈兰德在禁区里一样：机会一来，稳稳拿下 ⚽🔥✨",
      backFooter: "MAN CITY · GOAL MACHINE"
    },
    {
      id: "twinkle-2",
      theme: "twinkle",
      image: "photos/twinkle-2.PNG",
      caption: "Make A Wish 🕯️",
      backText: "闭上眼睛许个愿吧，树顶和蛋糕上的星星人都会帮你记住这个愿望 🌟",
      backFooter: "WISH GRANTED"
    },
    {
      id: "olise-polaroid",
      theme: "olise",
      image: "photos/olise-3.PNG",        // 树上拍立得：olise-3.png
      caption: "Olise · Left Foot Magic 🪄",
      backText: "愿你新的一岁像奥利塞的左脚一样，优雅从容，轻轻一扣就有好事发生 ⚽✨",
      backFooter: "FC BAYERN · LEFT FOOT MAGIC"
    },
    {
      id: "linabell-2",
      theme: "linabell",
      image: "photos/linabell-2.PNG",
      caption: "Sweet Discovery 🦊",
      backText: "今天的小侦探报告：快乐指数 100%，好运指数超标！🌸🔍",
      backFooter: "PINK STARDUST"
    },
    {
      id: "twinkle-3",
      theme: "twinkle",
      image: "photos/twinkle-3.PNG",
      caption: "Little Starlight 🌟",
      backText: "把一整袋闪闪发光的好运装进新的一岁，愿每天都有小惊喜降临 ⭐✨",
      backFooter: "TWINKLE · GOOD LUCK"
    },
    {
      id: "linabell-3",
      theme: "linabell",
      image: "photos/linabell-3.PNG",
      caption: "Fluffy Wonder 🌸",
      backText: "摇摇蓬松大尾巴，把新的一岁所有的开心与奇遇都搜集齐 🦊🌸✨",
      backFooter: "LINABELL · WONDERLAND"
    },

    // ==================== B. 点击小人物 / 球衣触发的 4 张专属卡（不重复挂在树上） ====================
    {
      id: "haaland-chibi",
      theme: "haaland",
      hideOnTree: true,
      image: "photos/haaland.PNG",        // 点击 Q版 Haaland 小人物：haaland.png
      caption: "Haaland · Zen Mode 🧘‍♂️",
      backText: "今日暂停冥想打坐，专程为你送上满格能量与一整年的好状态 ⚽🧘‍♂️✨",
      backFooter: "MAN CITY · ZEN STRIKER"
    },
    {
      id: "haaland-jersey",
      theme: "haaland",
      hideOnTree: true,
      image: "photos/haaland-2.PNG",      // 点击 #9 球衣：haaland-2.png
      caption: "Erling Haaland · #9 ⚽",
      backText: "新岁生日帽子戏法已送达！祝你新的一岁火力全开，所向披靡 ⚽🔥✨",
      backFooter: "MAN CITY 26/27 · HAALAND #9"
    },
    {
      id: "olise-chibi",
      theme: "olise",
      hideOnTree: true,
      image: "photos/olise.PNG",          // 点击 Q版 Olise 小人物：olise.png
      caption: "Olise · Ice Cold 🤫",
      backText: "祝你新的一岁也有奥利塞同款松弛感：遇事不慌，烦恼全清，好事照进 ⚽✨",
      backFooter: "FC BAYERN · NONCHALANT #17"
    },
    {
      id: "olise-jersey",
      theme: "olise",
      hideOnTree: true,
      image: "photos/olise-2.PNG",        // 点击 #17 球衣：olise-2.png
      caption: "Michael Olise · #17 ⚽",
      backText: "主场灯光已点亮，新的一岁每一天都是属于你的世界波时刻 ⚽🏆✨",
      backFooter: "FC BAYERN 26/27 · OLISE #17"
    }
  ]
};
