import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { url } from '../utils/url';

export async function GET(context) {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const siteRoot = new URL(url('/'), context.site);

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: siteRoot,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      categories: [post.data.category, ...post.data.tags],
      link: new URL(url(`/posts/${post.id}`), context.site).href,
    })),
    customData: '<language>zh-Hant</language>',
  });
}
