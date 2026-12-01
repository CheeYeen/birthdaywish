/**
 * ============================================================================
 * ✨ 生日祝福星光宇宙 · 专属配置文件 (config.js)
 * ============================================================================
 * 使用方法：
 * 1. 直接用「记事本」或任意编辑器打开本文件，修改引号 "" 里的文字即可保存生效。
 * 2. 换照片只需把图片放进同目录的 `photos` 文件夹，并在下方填入路径（如 "photos/1.jpg"）。
 * 3. 如果某张卡片暂时没放真实图片（留空 "" 或文件不存在），网页会自动显示高颜值主题插画占位图，绝不会裂图！
 * 4. 卡片数量不限：你可以自由复制增加到 20~35 张，也可以删减到 6~8 张，3D 树和蛋糕会自动均匀排布。
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // ======================== 1. 主角与寄件人信息 ========================
  recipientName: "My Star",               // 她的名字或昵称（显示在主标题和信封上，中英文皆可，例如 "Yumii" 或 "宝宝"）
  birthdayDateText: "DECEMBER · SPECIAL EDITION", // 主标题上方的小字日期（例如 "NOVEMBER 24, 2026"）
  envelopeDateText: "2026 · 12 · 01",     // 信封与信纸上的日期
  senderName: "Yours",                    // 信封落款人（显示为 "from ___"）

  // ======================== 2. 开场火漆信封与信件内容 ========================
  envelopeTopHint: "A LITTLE MAGIC, SEALED FOR YOU",
  envelopeCoverScript: "Happy Birthday · For You", // 信封正下方的手写体小字
  envelopeBottomHint: "点击小狐狸火漆开启 · OPEN YOUR LITTLE UNIVERSE",

  letterHeader: "WITH LOVE & STARDUST",
  letterTitle: "Happy Birthday,",
  // 信纸正文（每一行是一句，支持自由增减行数）
  letterLines: [
    "愿你眼里永远有星辰闪烁，",
    "身边常伴鲜花、热爱与奇遇。",
    "新的一岁，所有愿望都被温柔点亮 ✨"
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
  // 轻触星星人、琳娜贝儿或丝带礼盒时，不弹卡片，而是 Q 弹跳起 + 绽放专属火花/爱心/礼花 + 飘出 1.5 秒微光小字：
  charmWhispers: {
    charm1: "汪汪！捕捉今日份闪亮好运 ⭐",
    charm2: "咔嚓 📸 定格最可爱的寿星！",
    charm3: "裹紧小星毯，烦恼统统退散 ✨",
    charm4: "嘎嘎欢呼！新的一岁冲鸭 🐤⭐",
    charm5: "寄出一封装满星光的生日情书 💌",
    charm6: "今日甜度 100% 莓烦恼 🍓✨",
    linabell1: "小侦探发现：最甜的寿星在这里 🌸💗",
    linabell2: "放大镜认证：新岁快乐与偏爱翻倍 🔍💖",
    topStar: "闭上眼许个愿吧，星星都听见啦 🌟",
    gifts: [
      "拆开一份新岁暴富与开心 🎁✨",
      "好运正在派送中，请寿星签收 🎀",
      "愿你永远被温柔、鲜花与热爱包围 💖",
      "心想事成 Buff 已叠满 🎂🎉",
      "今日限定魔法：所有愿望即刻兑现 🪄✨"
    ]
  },

  // ======================== 6. 拍立得相纸与球衣专属彩蛋卡槽 ========================
  /**
   * theme 说明（决定卡片背面的 V1 绶带款式与默认占位插画）：
   * - "linabell" : 琳娜贝儿款（樱花粉×兰花紫爪印放大镜绶带 + 蝴蝶兰徽章）
   * - "twinkle"  : 泡泡玛特星星人款（暖黄×腮红橘 MAKE A WISH 绶带 + 尖帽星星人徽章）
   * - "haaland"  : 哈兰德款（V1 双绶带：曼城 26/27 天蓝渐变白边 #9 主高亮 + 拜仁 #17）
   * - "olise"    : 奥利塞款（V1 双绶带：拜仁 26/27 正红暗竖纹白金边 #17 主高亮 + 曼城 #9）
   * - "memory"   : 日常回忆款（米白烫金信笺卡背 + 玫瑰金星光邮戳，适合放她的美照或你们的合照）
   */
  cards: [
    // ---- 四大喜好专属主题彩蛋卡（点击树上的放大镜/星星/金球挂饰也会精准打开它们！） ----
    {
      id: "linabell-main",
      theme: "linabell",
      image: "photos/linabell.jpg",       // 把琳娜贝儿美图命名为 linabell.jpg 放进 photos 即可自动显示
      caption: "Detective of Joy 🌸",
      backText: "拿着小放大镜搜集了一整年的甜美线索——发现全世界最可爱的寿星就在眼前 🔍🌸",
      backFooter: "LINABELL · CLUE OF JOY"
    },
    {
      id: "twinkle-main",
      theme: "twinkle",
      image: "photos/twinkle.jpg",        // 把泡泡玛特星星人图命名为 twinkle.jpg 放进 photos 即可自动显示
      caption: "Twinkle Twinkle ⭐",
      backText: "Stars can't shine without darkness. 愿每一颗守护你的小星星，都把你的愿望一一照亮 ✨",
      backFooter: "TWINKLE TWINKLE · MAKE A WISH"
    },
    {
      id: "haaland-9",
      theme: "haaland",
      image: "photos/haaland.jpg",        // 把 Haaland 帅照命名为 haaland.jpg 放进 photos 即可自动显示
      caption: "Erling Haaland · #9 ⚽",
      backText: "今日暂停冥想打坐，专程为你送上新岁生日帽子戏法！祝你新的一岁火力全开 ⚽🧘‍♂️✨",
      backFooter: "MAN CITY 26/27 · HAALAND #9"
    },
    {
      id: "olise-17",
      theme: "olise",
      image: "photos/olise.jpg",          // 把 Olise 帅照命名为 olise.jpg 放进 photos 即可自动显示
      caption: "Michael Olise · #17 ⚽",
      backText: "表面云淡风轻指指手腕，其实祝你生日快乐这件事，必须是世界级水准 🎂⚽✨",
      backFooter: "FC BAYERN 26/27 · OLISE #17"
    },

    // ---- 日常美好回忆拍立得卡槽（把照片命名为 1.jpg ~ 10.jpg 放进 photos 文件夹即可！） ----
    {
      theme: "memory",
      image: "photos/1.jpg",
      caption: "2026 · 闪光时刻 01",
      backText: "每一次笑起来的瞬间，都值得被收进这片星河里珍藏 ✨",
      backFooter: "MEMORY IN THE STARS"
    },
    {
      theme: "memory",
      image: "photos/2.jpg",
      caption: "2026 · 温柔日常 02",
      backText: "愿你永远保有这份自由、明朗与开心 🌸",
      backFooter: "SWEET MOMENT"
    },
    {
      theme: "memory",
      image: "photos/3.jpg",
      caption: "2026 · 心动瞬间 03",
      backText: "把今天所有的星光和好运都打包送给你 🎁",
      backFooter: "LITTLE UNIVERSE"
    },
    {
      theme: "memory",
      image: "photos/4.jpg",
      caption: "2026 · 美好纪念 04",
      backText: "生活偶尔忙碌，但别忘了你本身就是发光体 ⭐",
      backFooter: "KEEP SHINING"
    },
    {
      theme: "linabell",
      image: "photos/5.jpg",
      caption: "Sweet Discovery 🦊",
      backText: "今天的小侦探报告：快乐指数 100%，可爱指数超标！🌸🔍",
      backFooter: "PINK STARDUST"
    },
    {
      theme: "twinkle",
      image: "photos/6.jpg",
      caption: "Make A Wish 🕯️",
      backText: "闭上眼睛许个愿吧，树顶和蛋糕上的星星人都在替你守护这个愿望 🌟",
      backFooter: "WISH GRANTED"
    },
    {
      theme: "memory",
      image: "photos/7.jpg",
      caption: "2026 · 快乐碎片 07",
      backText: "愿新的一岁有看不完的好球、拆不完的惊喜和吃不完的美味 🎂",
      backFooter: "HAPPY BIRTHDAY"
    },
    {
      theme: "memory",
      image: "photos/8.jpg",
      caption: "2026 · 星夜珍藏 08",
      backText: "不管走多远，抬头看星星的时候，总会有一束光为你而亮 💫",
      backFooter: "WRITTEN IN THE STARS"
    },
    {
      theme: "memory",
      image: "photos/9.jpg",
      caption: "2026 · 偏爱瞬间 09",
      backText: "年年有今日，岁岁皆欢愉，生日快乐！🎉",
      backFooter: "SPECIAL EDITION"
    },
    {
      theme: "memory",
      image: "photos/10.jpg",
      caption: "2026 · 未完待续 10",
      backText: "未来的故事还有很多页，我们继续一起收集更多闪亮的拍立得吧 ✨",
      backFooter: "TO BE CONTINUED"
    }
  ]
};
