import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, loadEnv } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const outputDirectory = path.join(root, 'dist');
const buildEnv = loadEnv('production', root, 'VITE_');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function setMeta(html, attribute, key, content) {
  const tagPattern = new RegExp(`<meta(?=[^>]*\\b${attribute}="${key}")[^>]*>`);
  if (!tagPattern.test(html)) {
    throw new Error(`Missing meta tag ${attribute}="${key}" in index.html`);
  }
  return html.replace(
    tagPattern,
    `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`
  );
}

const vite = await createServer({
  configFile: path.join(root, 'vite.config.ts'),
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const [{ render }, { seoPages }] = await Promise.all([
    vite.ssrLoadModule('/src/entry-server.tsx'),
    vite.ssrLoadModule('/src/routes.ts'),
  ]);
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
  const verificationToken =
    process.env.VITE_GOOGLE_SITE_VERIFICATION ||
    buildEnv.VITE_GOOGLE_SITE_VERIFICATION ||
    '';
  const sitemapEntries = [];

  for (const page of seoPages) {
    const canonicalUrl = `https://santcomplex.com${page.path === '/' ? '/' : page.path}`;
    let html = template.replace(
      '<div id="root"></div>',
      `<div id="root">${render(page.path)}</div>`
    );

    if (!html.includes('<div id="root">')) {
      throw new Error(`Could not find the React root for route ${page.path}`);
    }

    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
    html = setMeta(html, 'name', 'description', page.description);
    html = setMeta(html, 'name', 'robots', 'index,follow');
    html = setMeta(html, 'property', 'og:title', page.title);
    html = setMeta(html, 'property', 'og:description', page.description);
    html = setMeta(html, 'property', 'og:url', canonicalUrl);
    html = setMeta(html, 'name', 'twitter:title', page.title);
    html = setMeta(html, 'name', 'twitter:description', page.description);
    html = html.replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    );

    const verificationTag = verificationToken
      ? `<meta name="google-site-verification" content="${escapeHtml(verificationToken)}" />`
      : '';
    const verificationMetaPattern =
      /<meta name="google-site-verification" content="[^"]*" \/>/;
    html = verificationMetaPattern.test(html)
      ? html.replace(verificationMetaPattern, verificationTag)
      : verificationToken
        ? html.replace('</head>', `    ${verificationTag}\n  </head>`)
        : html;

    const outputPath = page.path === '/'
      ? path.join(outputDirectory, 'index.html')
      : path.join(outputDirectory, page.path.slice(1), 'index.html');
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html);
    sitemapEntries.push(`  <url><loc>${canonicalUrl}</loc></url>`);
  }

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries,
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemap);
} finally {
  await vite.close();
}
