import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, getCategoryById, type Category } from '../consts';

export type PostEntry = CollectionEntry<'posts'>;

/**
 * 取得所有非草稿文章，依 pubDate 由新到舊排序（同日則依 id 穩定排序）。
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => {
    const diff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * 格式化日期為台灣繁體中文閱讀格式（例：2026 年 11 月 14 日）。
 */
export function formatDateZh(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  return `${year} 年 ${month} 月 ${day} 日`;
}

/**
 * 格式化為短日期（例：2026.11.14），用於緊湊卡片資訊列。
 */
export function formatDateCompact(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

/**
 * 依中文字數與英文詞數估算閱讀時間（分鐘，最少 1 分鐘）。
 */
export function estimateReadingMinutes(body: string | undefined): number {
  if (!body) return 1;
  const plain = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ');

  const cjkChars = (plain.match(/[\u4E00-\u9FFF\u3400-\u4DBF]/g) ?? []).length;
  const latinWords = (plain.match(/[A-Za-z0-9]+/g) ?? []).length;

  const minutes = cjkChars / 360 + latinWords / 200;
  return Math.max(1, Math.round(minutes));
}

/**
 * 計算全部與各分類的已發布文章數。
 */
export function getCategoryCounts(posts: PostEntry[]): Record<string, number> {
  const counts: Record<string, number> = { all: posts.length };
  for (const cat of CATEGORIES) {
    counts[cat.slug] = 0;
  }
  for (const post of posts) {
    const cat = getCategoryById(post.data.category);
    if (cat) {
      counts[cat.slug] = (counts[cat.slug] ?? 0) + 1;
    }
  }
  return counts;
}

/**
 * 取得文章分類物件，保證回傳有效的 Category。
 */
export function resolvePostCategory(post: PostEntry): Category {
  return getCategoryById(post.data.category) ?? CATEGORIES[0];
}

/**
 * 判斷外部連結是否真實可用（須為 available 且以 https:// 或 http:// 開頭）。
 */
export function isActiveExternalHref(
  href: string | undefined,
  status: 'available' | 'coming-soon',
): boolean {
  if (status !== 'available' || !href) return false;
  return /^https?:\/\//i.test(href.trim());
}
