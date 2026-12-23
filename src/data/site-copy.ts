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
    subTagline: '光影筆記 生活隨筆',
  },
  home: {
    heroTitle: '替日常留一處有光',
    heroLead: '',
    introTitle: '這座慢慢生長的文字溫室',
    introBody: [],
    featuredTitle: '精選筆記',
    allPostsLabel: '閱讀全部文章',
  },
  about: {
    title: '關於 Topos',
    lead: '沒有窗的地方，書寫剩下的日子',
    body: [],
  },
  resources: {
    title: '常用植物資源與筆記工具',
    intro:
      '日常查閱植物名錄、原生習性與園藝資料時常打開的幾個台灣本土網站，也預留了之後整理開放的自用檢核表。',
    items: [],
  },
  products: {
    title: '籌備中的數位筆記與提案',
    intro:
      '把這幾年累積的觀察紀錄慢慢整理成可帶回日常使用的模板與工具，未來有小型合作或企劃也會在這裡分享。',
    items: [],
  },
  footer: {
    note: '與植物共居的日常筆記，願每一扇窗邊都有合適的光與風。',
  },
};
