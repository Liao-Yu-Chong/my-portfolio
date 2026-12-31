/**
 * 全站內容都集中在這裡 —— 改文案、換連結、加專案都只要動這個檔案。
 * 標了 TODO 的欄位是我先放的預設值，請換成你自己的。
 */

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export const profile = {
  name: '廖宥驄',
  nameEn: 'Evan Liao',
  role: 'Frontend Engineer',
  company: '珊琳有限公司',
  location: '高雄市, 台灣',

  /**
   * 頭像路徑，不含副檔名 —— 會載入 /avatar.avif，舊瀏覽器退回 /avatar.webp。
   * 換頭像：把新照片存成 assets/avatar.png，執行 `npm run avatar`。
   */
  avatar: '/avatar',

  /**
   * 首頁大標。橘色的字型參考線量的是第一行，所以第一行最好是完整的一句話開頭。
   * 七個英文字以內；寬螢幕會排成兩行，手機會在空白處自然斷行。
   * 改了這句，分享預覽圖也要重做：見 assets/og.html 開頭的說明。
   */
  headline: 'I build interfaces, refactor legacy, ship what lasts.',

  /** 大標下的一句話（Hallmark：十二個字左右，從自我介紹濃縮）。 */
  summary: '高雄的前端工程師，用 Next.js 重構企業 ERP，以 AI 協作開發。',

  /** 目前是否接案／找機會 —— 設 false 會拿掉 hero 上這行字 */
  available: true,
  availabilityLabel: '開放新機會，可談接案',
} as const;

/* ------------------------------------------------------------------ */
/* Route（關於：職涯路線）                                              */
/* ------------------------------------------------------------------ */

export type RouteStop = {
  /** 站牌上的完整時間 */
  when: string;
  /** 底部進度列用的短標籤，手機上只顯示這個 */
  short: string;
  /** 站名：公司，或最後一站的「下一站」 */
  where: string;
  /** 站名下的一行：在那裡做的系統 */
  line: string;
  text: string;
  tags?: string[];
};

/**
 * 「關於」區是一條往前開的路：往下捲，每一站從遠處靠近。
 * 照時間排；最後一站是現在的狀態。加一站、改文案都只要動這裡。
 */
export const route = {
  title: 'The road so far',
  lead: '三段前端歷練，從 Angular / RxJs / NgRx 的企業級生態一路走到 React 與 Next.js。我關注的始終是同一件事：用清晰的架構，做出讓人信任的介面。',
  stops: [
    {
      when: '2022 – 2023',
      short: '2022',
      where: '哈瑪星科技',
      line: 'ERP／BPM 簽核流程系統',
      text: '前端職涯的起點。用 Angular 做 ERP 與 BPM 簽核流程，打下狀態管理和模組化開發的基礎。',
      tags: ['Angular', 'RxJs', 'NgRx', 'PrimeNG'],
    },
    {
      when: '2024',
      short: '2024',
      where: '席恩資訊',
      line: 'AI 產文與客服機器人',
      text: '用 Angular 做 AI 對話介面和管理後台，處理串流回應與長列表效能。',
      tags: ['Angular', 'TypeScript', 'RxJs'],
    },
    {
      when: '2025 至今',
      short: '2025',
      where: '珊琳有限公司',
      line: '企業 ERP 重構',
      text: '從 Angular 走到 React 生態：用 Next.js 重構企業內部 ERP，把長年堆疊的表單與流程收斂成共用元件。2026 年也做了心一官網的前台與後台介面，並把 AI 協作納入開發流程。',
      tags: ['Next.js', 'React', 'TypeScript', 'ShadCn UI'],
    },
    {
      when: '接下來',
      short: '下一站',
      where: '下一站',
      line: '開放新機會，可談接案',
      text: '在職中，同時對新機會與小型接案保持開放。人在高雄，也可以遠端。想聊聊就寫信給我，或直接約個時間。',
    },
  ] satisfies RouteStop[],
};

/* ------------------------------------------------------------------ */
/* Workflow（AI 協作）                                                 */
/* ------------------------------------------------------------------ */

/**
 * 怎麼用 AI 開發：四個步驟，加一個有結果的案例。
 * 案例的數字是 2026-12-22 在開發環境量的，改數字前先重量，量測條件要一起寫在 note。
 */
export const workflow = {
  title: 'How I work with AI',
  lead: '用 Claude Code 和 Codex 開發，範圍、取捨和驗收由我決定。',
  steps: [
    {
      name: '拆解需求',
      text: '先寫清楚要做什麼、不做什麼，以及怎麼樣才算完成。',
    },
    {
      name: '對齊計畫',
      text: '一個 AI 寫計畫，另一個挑錯。意見不同就回頭查程式碼，由我定案後才動工。',
    },
    {
      name: '依規範實作',
      text: '團隊的開發規範寫進 AGENTS.md，例如先用現有的共用元件，不自行推測權限和商務規則。',
    },
    {
      name: '審查與實測',
      text: '兩個 AI 分開審查改動，再到實際畫面操作，確認結果符合需求。',
    },
  ],
  example: {
    name: '案例：ERP 簽核列表查詢',
    before: '原本約 32 秒，現在',
    after: '2 到 3 秒',
    facts: [
      { term: '原因', text: '後端把每張單逐筆查完，才在記憶體裡篩選和分頁。' },
      { term: '做法', text: '我先在資料庫排除看不到的單，其餘改成批次讀取。前端也不再等簽名圖片載入。前後端都由我完成。' },
      { term: '確認', text: '新舊兩版同時執行，60 組查詢的回應完全相同。' },
    ],
    note: '開發環境實測。簽核單據較多的帳號，查詢時間會更長。',
  },
};

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export type SkillGroup = {
  /** 複合字，第一段會亮、第二段會暗 */
  head: [string, string];
  caption: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    head: ['Frontend', 'Tools'],
    caption: '每天在用的',
    items: [
      'TypeScript',
      'JavaScript (ES6+)',
      'Angular',
      'React',
      'Next.js',
      'RxJs',
      'NgRx',
      'CSS3 / SCSS',
      'RWD',
    ],
  },
  {
    // TODO: 後端這欄我只填了你履歷上找得到的，有做過別的記得補
    head: ['Backend', 'Tools'],
    caption: '串接與協作',
    items: ['Node.js', 'RESTful API', 'Git', 'BitBucket', 'GitHub Actions'],
  },
  {
    head: ['UI', 'Libraries'],
    caption: '介面的零件庫',
    items: [
      'ShadCn UI',
      'PrimeNG',
      'Tailwind CSS',
      'Framer Motion',
      'Radix UI',
      'date-fns',
      '@dnd-kit',
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Playlist                                                            */
/* ------------------------------------------------------------------ */

/**
 * 頁尾的一行小字，不是獨立區塊。
 *
 * 換成真的，或把 tracks 清成空陣列 —— 整行就會消失。
 * 放假的歌單比沒有歌單更糟：有人真的跟你聊起來會很尷尬。
 */
export const playlist = {
  label: '寫 code 時在聽',
  /** 填了才會出現「整張歌單」連結，例：'https://open.spotify.com/playlist/xxxx' */
  playlistUrl: '',
  tracks: [
    { title: 'Just a Boy', artist: 'DrINsaNE' },
    { title: 'Lose My Mind (feat. Doja Cat) [From F1® The Movie]', artist: 'Don Toliver, Doja Cat, F1 The Album' },
    { title: 'Take Over', artist: 'League of Legends, Max' },
  ],
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type Project = {
  name: string;
  /** 專案類型標籤，出現在卡片左上 */
  kind: string;
  /** 公司／個人專案的來源標註 */
  context: string;
  year: string;
  /** 卡片上的一句話：它是什麼、幫誰做了什麼。比 description 短得多。 */
  summary: string;
  /** 點開卡片後的完整說明 */
  description: string;
  /** 有實測數字的成果，顯示在說明下方。目前和「流程」區的案例共用同一份內容 */
  result?: typeof workflow.example;
  /**
   * 真實畫面截圖（public/ 底下的路徑）。第一張當卡片封面，點開後可以一張張切換。
   * label 是縮圖下的兩三個字，caption 是大圖下的完整說明。
   * 內部系統沒有截圖就留空，改用 schematic 畫一張示意圖。
   */
  captures?: { src: string; width: number; height: number; label: string; caption: string }[];
  /** 可直接在作品視窗玩的遊戲，輪播仍使用第一張截圖。 */
  game?: 'harbor-start';
  /** 沒有截圖時的示意圖：erp 表單與表格、chat 對話介面、flow 簽核流程、shop 產品官網 */
  schematic?: 'erp' | 'chat' | 'flow' | 'shop';
  live?: string;
  github?: string;
  /** 內部系統不能公開時，用這個說明為什麼沒有連結 */
  privateNote?: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    name: '企業 ERP 重構',
    kind: '商業專案，內部系統',
    context: '珊琳有限公司，誠諾 ERP',
    year: '2025 至今',
    summary: '重新設計簽核流程設定，把重複的表單、表格和篩選收斂成共用元件。',
    description:
      '以 Next.js 與 ShadCn UI 重構企業內部 ERP，把重複的表單、表格與篩選抽成共用元件，篩選列在手機上改成底部抽屜。我重新設計了簽核流程設定，管理者也能看到簽核卡在哪裡、建議怎麼處理。大檔附件改用切片上傳，網路中斷時會自動重試。開發團隊自誠諾開發部門獨立為珊琳後，專案延續進行。',
    result: workflow.example,
    schematic: 'erp',
    privateNote: '內部系統，不公開原始碼',
    tags: ['Next.js', 'React', 'TypeScript', 'ShadCn UI', 'Tailwind CSS'],
  },
  {
    name: 'F1 Grid',
    kind: '個人專案，F1 互動圖鑑',
    context: 'Personal',
    year: '2026',
    summary: '切換 11 支車隊的塗裝，從車號認識 22 位車手。',
    description:
      '同樣是深藍色的 Red Bull，怎麼分辨是誰在開？把游標移到車手照片上，賽車就會換上他的車號。點一下照片，還能並排比較兩位隊友。我用 SVG 畫出共用的底盤，再用 JavaScript 切換 11 支車隊的塗裝和車手陣容。',
    captures: [
      { src: '/work/f1-home.webp', width: 1344, height: 924, label: '首頁', caption: '在 Verstappen 和 Hadjar 的照片間移動游標，車號會在 3 和 6 之間切換。' },
      { src: '/work/f1-teams.webp', width: 1344, height: 924, label: '車隊', caption: '打開 McLaren 的車隊檔案，查看車隊基地、動力單元和歷年奪冠次數。' },
      { src: '/work/f1-drivers.webp', width: 1024, height: 704, label: '車手', caption: '並排對照 Ferrari 兩位車手的車號、國籍和世界冠軍次數。' },
      { src: '/work/f1-circuits.webp', width: 1120, height: 770, label: '賽曆', caption: '從 23 站賽程中篩出 6 站衝刺賽，點選賽道圖就能放大看彎道。' },
      { src: '/work/f1-standings.webp', width: 1344, height: 924, label: '積分榜', caption: '車手與車隊積分來自 Jolpica-F1，色條越長，積分越接近榜首。' },
      { src: '/work/f1-start.webp', width: 1344, height: 924, label: '起跑', caption: '五盞紅燈全熄後，按空白鍵或點「起跑」測試反應時間。提早按就算搶跑。' },
    ],
    live: 'https://liao-yu-chong.github.io/F1/',
    github: 'https://github.com/Liao-Yu-Chong/F1',
    tags: ['JavaScript', 'SVG', 'SCSS', 'Jolpica-F1 API'],
  },
  {
    name: '心一包裝飲用水官網',
    kind: '商業專案，品牌官網與後台',
    context: '珊琳有限公司，與後端工程師合作',
    year: '2026',
    summary: '從產品、詢價到 AI 客製化預覽，前台和管理後台一起做。',
    description:
      '為包裝飲用水品牌改版官網。我主要負責前台和管理後台的介面：訪客可以瀏覽產品、整理詢價清單，也能用 AI 精靈預覽客製化包裝；管理者在後台維護產品、詢價紀錄、帳號與權限。圖片生成的後端串接由同事負責，我做精靈的操作流程，以及生成中、部分成功和失敗時的畫面。',
    schematic: 'shop',
    privateNote: '商業專案，不公開原始碼',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    name: '高雄港起跑挑戰',
    kind: '個人專案，互動遊戲',
    context: 'Personal',
    year: '2026',
    summary: '五盞紅燈全熄，立刻起跑。你的反應能快過 200 毫秒嗎？',
    description:
      '把 F1 Grid 的起跑燈搬到高雄港，用像素畫出 85 大樓和港邊的貨櫃吊車。選好塗裝，按下「開始挑戰」。每回合熄燈時間都不同，等五盞紅燈全熄，再按一次按鈕或空白鍵。提早按就算搶跑。',
    game: 'harbor-start',
    captures: [
      { src: '/work/harbor-start.png', width: 262, height: 180, label: '起跑線', caption: '高雄港起跑線上的賽車與五盞紅燈。' },
    ],
    tags: ['React', 'TypeScript', 'Canvas 2D'],
  },
  {
    name: 'AI 產文與客服機器人',
    kind: '商業專案，產品前端',
    context: '席恩資訊',
    year: '2024',
    summary: '即時互動的對話介面與管理後台，處理串流回應與長列表效能。',
    description:
      '參與 AI 產文與客服機器人產品的前端開發。以 Angular 串接後端 API，打造即時互動的對話介面與管理後台，處理串流回應與長列表效能。',
    schematic: 'chat',
    privateNote: '商業產品，不公開原始碼',
    tags: ['Angular', 'TypeScript', 'RxJs', 'SCSS', 'RESTful API'],
  },
  {
    name: 'ERP / BPM 流程系統',
    kind: '商業專案，流程引擎',
    context: '哈瑪星科技',
    year: '2022 到 2023',
    summary: 'ERP 與 BPM 簽核流程系統，前端職涯的起點。',
    description:
      '前端職涯的起點。以 Angular 搭配 PrimeNG 開發 ERP 與 BPM 簽核流程系統，深入 RxJs 與 NgRx 狀態管理，奠定模組化開發與版本控制的實務基礎。',
    schematic: 'flow',
    privateNote: '內部系統，不公開原始碼',
    tags: ['Angular', 'RxJs', 'NgRx', 'PrimeNG', 'BPM', 'BitBucket'],
  },
];

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const contact = {
  /** Email 在 runtime 才組起來，原始碼裡不會有純文字信箱 */
  emailUser: 'evan100225',
  emailDomain: 'gmail.com',

  phone: '0967-033-917',

  socials: [
    {
      label: 'GitHub',
      handle: 'Liao-Yu-Chong',
      href: 'https://github.com/Liao-Yu-Chong',
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Nav                                                                 */
/* ------------------------------------------------------------------ */

/** 照頁面上的順序排；導覽列會標出目前讀到哪一段 */
export const navSections = [
  { id: 'work', label: '作品' },
  { id: 'intro', label: '關於' },
  { id: 'workflow', label: '流程' },
  { id: 'stack', label: '技術' },
  { id: 'contact', label: '聯絡' },
] as const;
