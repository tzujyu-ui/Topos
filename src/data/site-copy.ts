export type ItemStatus = 'available' | 'coming-soon';

export interface ResourceItem {
  name: string;
  description: string;
  href: string;
  status: ItemStatus;
}

export interface ProductItem {
  name: string;
  description: string;
  href?: string;
  priceNote?: string;
  status: ItemStatus;
}

export interface SiteCopy {
  brand: {
    name: string;
    tagline: string;
    subTagline: string;
  };
  home: {
    heroTitle: string;
    heroLead: string;
    introTitle: string;
    introBody: string[];
    featuredTitle: string;
    allPostsLabel: string;
  };
  about: {
    title: string;
    lead: string;
    body: string[];
  };
  resources: {
    title: string;
    intro: string;
    items: ResourceItem[];
  };
  products: {
    title: string;
    intro: string;
    items: ProductItem[];
  };
  footer: {
    note: string;
  };
}

export const siteCopy: SiteCopy = {
  brand: {
    name: 'Topos',
    tagline: '在光影與盆土之間，照看植物，也安頓日常。',
    subTagline: '植物養護觀察・居家光影筆記・生活隨筆',
  },
  home: {
    heroTitle: '替日常留一處有光、能呼吸的角落',
    heroLead:
      'Topos 取自希臘文「場所」之意。我在這裡寫下窗邊植物隨季節變化的養護筆記，也記下澆水、換盆與等待之間，那些讓日子慢下來的片刻。',
    introTitle: '這座慢慢生長的文字溫室',
    introBody: [
      '陽台上的葉片從不照著行事曆長大。哪一季東邊光線斜得深一點、連雨天介質乾得慢了兩天，指尖探進盆土便能感覺得到。',
      'Topos 記錄這些貼近雙手的實作經驗——從散射光位置、粗顆粒介質比例到換盆前後的細微變化，也收錄照顧植物時自然浮現的生活思考。不急著整理出萬用公式，只想陪同樣喜歡綠意的人，找到適合自家窗台與步調的相處方式。',
    ],
    featuredTitle: '精選筆記',
    allPostsLabel: '閱讀全部文章',
  },
  about: {
    title: '關於 Topos',
    lead: '從一扇東向窗台開始，寫給植物與慢下來的日子。',
    body: [
      '幾年前把第一盆五吋觀葉帶回租屋處陽台時，我只憑著一股想替房間添點綠意的念頭。經歷過梅雨季悶根、盛夏西曬焦邊，也經歷過為了等一片新葉舒展而每天湊近窗邊的早晨，雙手沾滿樹皮與泥土以後，才慢慢讀懂光線方向、空氣流通與盆土乾濕說的話。',
      '「Topos」在希臘文裡指的是具體的場所與位置。種植物久了會發現，每株植物回應的從來不是抽象理論，而是當下所處的那一小塊地方——窗框透進的微風、白牆折返的柔光、紅陶盆壁留住的涼意。過日子其實也很相似，比起急著奔向遠方，把眼前這方空間照看妥當，心便自然安穩下來。',
      '這個網站收錄兩條並行的書寫脈絡：「植物養護」放的是貼近台灣室內與陽台氣候的觀察紀錄與實作整理；「生活隨筆」則記下修剪、換盆與季節交替時浮現的念頭。兩者沒有清楚界線，往往都是在蹲下來摸摸盆土的那一刻同時發生的。',
      '這裡沒有密集更新的催促，只想像自家窗台一樣按著四季慢慢長出新葉。如果你也曾在一株植物前短暫停下腳步，歡迎常來坐坐。',
    ],
  },
  resources: {
    title: '常用植物資源與筆記工具',
    intro:
      '日常查閱植物名錄、原生習性與園藝資料時常打開的幾個台灣本土網站，也預留了之後整理開放的自用檢核表。',
    items: [
      {
        name: '農業知識入口網',
        description:
          '農業部建置的農業與園藝知識平台，收錄觀葉植物圖鑑、都市陽台栽培專區與常見病蟲害查詢資料。',
        href: 'https://kmweb.moa.gov.tw/',
        status: 'available',
      },
      {
        name: '臺灣野生植物資料庫（TBD）',
        description:
          '農業部生物多樣性研究所維護，可依中名或學名檢索四千餘種台灣維管束植物的形態特徵與生育環境。',
        href: 'https://tbd.tbn.org.tw/',
        status: 'available',
      },
      {
        name: '台灣植物資訊整合查詢系統',
        description:
          '國立台灣大學生態學與演化生物學研究所建置，整合台灣植物名彙、數位化標本影像與植物誌典藏文獻。',
        href: 'https://tai2.ntu.edu.tw/',
        status: 'available',
      },
      {
        name: '居家窗邊光照與澆水觀察清單',
        description:
          '整理採光方位紀錄、介質乾濕手感判斷與換季調整重點的 PDF 自用表單，方便列印貼在陽台牆面。',
        href: '',
        status: 'coming-soon',
      },
    ],
  },
  products: {
    title: '籌備中的數位筆記與提案',
    intro:
      '把這幾年累積的觀察紀錄慢慢整理成可帶回日常使用的模板與工具，未來有小型合作或企劃也會在這裡分享。',
    items: [
      {
        name: '四季觀葉養護觀察筆記模板',
        description:
          '依台灣濕熱夏季與微涼冬季習慣設計的數位紀錄模板，可追蹤每盆植物的擺放方位、抽葉週期、介質配方與澆水間隔。',
        priceNote: '數位下載・籌備中',
        status: 'coming-soon',
      },
      {
        name: '居家澆水與換盆節奏月曆',
        description:
          '結合節氣光線變化與室溫提醒的年度養護月曆，標註適合換盆、修剪、加強通風與減少給水的時間區段。',
        priceNote: '數位版與紙本企劃・籌備中',
        status: 'coming-soon',
      },
    ],
  },
  footer: {
    note: '與植物共居的日常筆記，願每一扇窗邊都有合適的光與風。',
  },
};
