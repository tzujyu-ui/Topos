export const SITE_TITLE = 'Topos';

export const SITE_DESCRIPTION =
  'Topos 是一處記錄植物養護實作與日常慢生活思考的靜謐筆記空間，陪你在光影、土壤與季節更迭之間，找到與植物共居的節奏。';

export type CategoryId = '植物養護' | '生活隨筆';
export type CategorySlug = 'plant-care' | 'life-notes';

export interface Category {
  readonly id: CategoryId;
  readonly slug: CategorySlug;
  readonly label: string;
  readonly description: string;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: '植物養護',
    slug: 'plant-care',
    label: '植物養護',
    description:
      '從光照、介質、澆水到季節換盆，整理可落地的室內植物照顧觀察與實作紀錄。',
  },
  {
    id: '生活隨筆',
    slug: 'life-notes',
    label: '生活隨筆',
    description:
      '在與植物共處的日常片段裡，慢下來感受時間、居住空間與內在節奏的生活思考。',
  },
] as const;

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}
