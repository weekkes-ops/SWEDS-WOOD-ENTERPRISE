import {useCallback, useEffect, useState} from 'react';

export const SYSTEM_LOGO_URL =
  '/assets/aistudio/0ab43f02-ba7e-4245-96fe-128e559e67d7_83ece0c7.jpg';

export type RouteMatch =
  | {page: 'home'}
  | {page: 'about'}
  | {page: 'home-furniture'; category?: string}
  | {page: 'office-furniture'; category?: string}
  | {page: 'catalog'; division?: string; category?: string}
  | {page: 'product'; id: string}
  | {page: 'services'}
  | {page: 'blog'}
  | {page: 'contact'; service?: string}
  | {page: 'admin'};

export function parseLocation(
  pathname: string,
  search: string
): RouteMatch {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const category = params.get('category') || undefined;
  const division = params.get('division') || undefined;
  const service = params.get('service') || undefined;

  if (cleanPath === '/about-us') {
    return {page: 'about'};
  }
  if (cleanPath === '/home-furniture') {
    return {page: 'home-furniture', category};
  }
  if (cleanPath === '/office-furniture') {
    return {page: 'office-furniture', category};
  }
  if (cleanPath === '/catalog' || cleanPath === '/products') {
    return {page: 'catalog', division, category};
  }
  if (cleanPath.startsWith('/product/')) {
    const id = decodeURIComponent(cleanPath.slice('/product/'.length));
    if (id) {
      return {page: 'product', id};
    }
  }
  if (cleanPath === '/services') {
    return {page: 'services'};
  }
  if (cleanPath === '/blog') {
    return {page: 'blog'};
  }
  if (cleanPath === '/contact-us' || cleanPath === '/inquire') {
    return {page: 'contact', service};
  }
  if (cleanPath === '/admin') {
    return {page: 'admin'};
  }
  return {page: 'home'};
}

export function buildCategoryUrl(
  division: 'Home Furniture' | 'Office Furniture',
  category?: string
): string {
  const base =
    division === 'Home Furniture' ? '/home-furniture' : '/office-furniture';
  if (!category || category === 'All') return base;
  return `${base}?category=${encodeURIComponent(category)}`;
}

export function buildProductUrl(id: string): string {
  return `/product/${encodeURIComponent(id)}`;
}

export function useAppRouter() {
  const [locationState, setLocationState] = useState<{
    pathname: string;
    search: string;
  }>(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPath = targetUrl.pathname;
    const nextSearch = targetUrl.search;
    if (
      window.location.pathname !== nextPath ||
      window.location.search !== nextSearch
    ) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}`);
      setLocationState({pathname: nextPath, search: nextSearch});
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const route = parseLocation(locationState.pathname, locationState.search);

  return {
    route,
    pathname: locationState.pathname,
    navigate,
  };
}
