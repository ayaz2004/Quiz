import { useEffect, useLayoutEffect } from 'react';
import { SITE_URL, DEFAULT_TITLE, DEFAULT_DESCRIPTION, withBrand } from '../config/site';

// Pages that are personal or one-off links: keep them out of search results
const NOINDEX_PREFIXES = [
  '/quiz/',
  '/attempts',
  '/profile',
  '/admin',
  '/verify-email',
  '/reset-password',
  '/forgot-password',
  '/tracked-results',
  '/my-questions',
  '/welcome',
];

const ensureMetaTag = (attr, value) => {
  let tag = document.querySelector(`meta[${attr}="${value}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, value);
    document.head.appendChild(tag);
  }
  return tag;
};

const ensureCanonicalTag = () => {
  let tag = document.querySelector('link[rel="canonical"]');
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', 'canonical');
    document.head.appendChild(tag);
  }
  return tag;
};

const upsertJsonLdScript = (id, jsonData) => {
  let scriptTag = document.getElementById(id);
  if (!scriptTag) {
    scriptTag = document.createElement('script');
    scriptTag.id = id;
    scriptTag.setAttribute('type', 'application/ld+json');
    document.head.appendChild(scriptTag);
  }
  scriptTag.textContent = JSON.stringify(jsonData);
};

const setTitle = (title) => {
  document.title = title;
  ensureMetaTag('property', 'og:title').setAttribute('content', title);
  ensureMetaTag('name', 'twitter:title').setAttribute('content', title);
};

const setDescription = (description) => {
  ensureMetaTag('name', 'description').setAttribute('content', description);
  ensureMetaTag('property', 'og:description').setAttribute('content', description);
  ensureMetaTag('name', 'twitter:description').setAttribute('content', description);
};

const setUrl = (path) => {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');
  const url = `${SITE_URL}${clean}`;
  ensureCanonicalTag().setAttribute('href', url);
  ensureMetaTag('property', 'og:url').setAttribute('content', url);
};

/**
 * Resets title, description, canonical URL and robots for every route, so a page
 * that sets no SEO of its own never keeps the previous page's tags. Call once in
 * the layout; it runs before the pages' usePageSeo, which then overrides it.
 */
export const useRouteSeoDefaults = (pathname) => {
  useLayoutEffect(() => {
    setTitle(DEFAULT_TITLE);
    setDescription(DEFAULT_DESCRIPTION);
    setUrl(pathname);
    const noindex = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    ensureMetaTag('name', 'robots').setAttribute(
      'content',
      noindex ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large'
    );
    document.getElementById('page-breadcrumb-jsonld')?.remove();
  }, [pathname]);
};

const usePageSeo = ({ title, description, path, breadcrumbs = [] }) => {
  const crumbsKey = JSON.stringify(breadcrumbs);

  useEffect(() => {
    if (title) setTitle(withBrand(title));
    if (description) setDescription(description);
    if (path) setUrl(path);

    const crumbs = JSON.parse(crumbsKey);
    if (crumbs.length > 0) {
      upsertJsonLdScript('page-breadcrumb-jsonld', {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${SITE_URL}${crumb.path}`,
        })),
      });
    }
  }, [title, description, path, crumbsKey]);
};

export default usePageSeo;
