const EXTERNAL_PROTOCOL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const FILE_EXTENSION_RE = /^[^.].*\.[a-z][a-z0-9]*$/i;

function normalizeBase(rawBase: string | undefined): string {
  const base = (rawBase ?? '/').trim();
  if (!base || base === '/') {
    return '/';
  }
  const stripped = base.replace(/^\/+|\/+$/g, '');
  return `/${stripped}/`;
}

/**
 * 將站內路徑與 `import.meta.env.BASE_URL` 結合，確保在 GitHub Pages 子路徑部署下
 * 不會產生雙斜線，並依路徑類型正確處理結尾斜線：
 *
 * - 外部連結（`http://`、`https://`、`mailto:`、`tel:`、`//...`）原樣回傳
 * - 純錨點（`#...`）與純查詢參數（`?...`）原樣回傳
 * - 一般頁面路徑自動補上結尾斜線（例如 `/` -> `/Topos/`、`/posts` -> `/Topos/posts/`）
 * - 帶副檔名的檔案路徑不補結尾斜線（例如 `/rss.xml` -> `/Topos/rss.xml`、`/favicon.svg` -> `/Topos/favicon.svg`）
 */
export function url(path: string = '/'): string {
  const base = normalizeBase(import.meta.env.BASE_URL);

  if (!path) {
    return base;
  }

  if (
    EXTERNAL_PROTOCOL_RE.test(path) ||
    path.startsWith('#') ||
    path.startsWith('?')
  ) {
    return path;
  }

  let pathname = path;
  let hash = '';
  let search = '';

  const hashIndex = pathname.indexOf('#');
  if (hashIndex !== -1) {
    hash = pathname.slice(hashIndex);
    pathname = pathname.slice(0, hashIndex);
  }

  const searchIndex = pathname.indexOf('?');
  if (searchIndex !== -1) {
    search = pathname.slice(searchIndex);
    pathname = pathname.slice(0, searchIndex);
  }

  const trimmedPath = pathname.replace(/^\/+/, '').replace(/\/{2,}/g, '/');
  if (!trimmedPath) {
    return `${base}${search}${hash}`;
  }

  const withoutTrailingSlash = trimmedPath.replace(/\/+$/, '');
  const lastSegment = withoutTrailingSlash.split('/').pop() ?? '';
  const isFilePath = FILE_EXTENSION_RE.test(lastSegment);

  const joined = `${base}${withoutTrailingSlash}${isFilePath ? '' : '/'}`;
  return `${joined}${search}${hash}`;
}
