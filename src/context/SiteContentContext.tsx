import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent.ts';
import type { SeoPageMeta, SiteContent } from '../types/nazrene.ts';

interface SiteContentContextValue {
  content: SiteContent;
  source: 'supabase' | 'default';
  publishedAt: string | null;
  loaded: boolean;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  source: 'default',
  publishedAt: null,
  loaded: false,
  refreshContent: async () => {},
});

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function getSeoForPath(pathname: string, content: SiteContent): SeoPageMeta | null {
  if (pathname.startsWith('/admin')) return null;
  if (pathname === '/') return content.seo.home;
  if (pathname.startsWith('/services')) return content.seo.services;
  if (pathname.startsWith('/pricing')) return content.seo.pricing;
  if (pathname.startsWith('/about')) return content.seo.about;
  if (pathname.startsWith('/contact')) return content.seo.contact;
  if (pathname.startsWith('/use-cases') || pathname.startsWith('/demo')) return content.seo.demo;
  return content.seo.home;
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [source, setSource] = useState<'supabase' | 'default'>('default');
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const location = useLocation();

  const refreshContent = useCallback(async () => {
    try {
      const response = await fetch('/api/content', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as {
        content?: SiteContent;
        source?: 'supabase' | 'default';
        publishedAt?: string | null;
      };
      if (data.content && typeof data.content === 'object') {
        setContent(data.content);
        setSource(data.source === 'supabase' ? 'supabase' : 'default');
        setPublishedAt(data.publishedAt ?? null);
      }
    } catch {
      // Keep default content cleanly on network failure
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) {
      document.title = `Workspace — ${content.navigation.brandName}`;
      return;
    }
    const seo = getSeoForPath(location.pathname, content);
    if (!seo) return;
    document.title = seo.title;
    setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.ogDescription);
  }, [location.pathname, content]);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content,
      source,
      publishedAt,
      loaded,
      refreshContent,
    }),
    [content, source, publishedAt, loaded, refreshContent]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
