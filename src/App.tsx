import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { UserProfile } from './types';
import { getComparisonStorageKey, getCurrentUser, getSavedProductsStorageKey } from './utils/auth';
import { getProduct } from './site/evidence';
import { ListDialog } from './site/ListDialog';
import { Ask } from './site/Chat';
import { Footer, Header, Site, Tray } from './site/ui';
import { Compare } from './site/Compare';
import { Credits, Home, HowItWorks, NotFound, ProductPage, Products, Saved } from './site/pages';

const MAX_PICKS = 4;

const readIds = (key: string): string[] => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter(id => getProduct(id)) : [];
  } catch {
    return [];
  }
};
const writeIds = (key: string, ids: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Private browsing or a full disk: the list still works until the tab closes
  }
};

/** The old site put these two in Compare for everyone. Nobody chose them, so drop that exact pair once. */
const readPicks = (key: string): string[] => {
  const ids = readIds(key);
  try {
    if (!localStorage.getItem('vox_picks_v2')) {
      localStorage.setItem('vox_picks_v2', '1');
      if ([...ids].sort().join() === 'galaxy-s24-ultra,iphone-16-pro-max') return [];
    }
  } catch { /* storage is off, so there is nothing old to clear */ }
  return ids;
};

const here = () => window.location.pathname + window.location.search;

/** Old addresses keep working after the redesign. */
const modernise = (path: string): string => {
  const [p, search = ''] = path.split('?');
  if (p === '/methodology') return '/how-it-works';
  if (p === '/search') return `/products${search ? `?${search}` : ''}`;
  return path.replace(/^(\/product\/[^/?]+)\/(reviews|calculation)/, '$1');
};

/** Up to four products of one kind. A phone beside a laptop tells no one anything. */
const oneKind = (ids: string[]): string[] => {
  const kind = getProduct(ids[0])?.category;
  return [...new Set(ids)].filter(id => getProduct(id)?.category === kind).slice(0, MAX_PICKS);
};

export const App: React.FC = () => {
  const [path, setPath] = useState(() => modernise(here()));
  const [user, setUser] = useState<UserProfile>(() => getCurrentUser());
  const [saved, setSaved] = useState<string[]>(() => readIds(getSavedProductsStorageKey(user.id)));
  const [picks, setPicksState] = useState<string[]>(() => {
    const linked = new URLSearchParams(window.location.search).get('ids');
    if (linked && window.location.pathname === '/compare') return oneKind(linked.split(',').filter(id => getProduct(id)));
    return oneKind(readPicks(getComparisonStorageKey(user.id)));
  });
  const [modal, setModal] = useState<'profile' | null>(null);

  const go = useCallback((to: string) => {
    if (to === here()) return;
    const samePage = to.split('?')[0] === window.location.pathname;
    window.history.pushState(null, '', to);
    setPath(to);
    // Changing a filter shouldn't throw the reader back to the top
    if (!samePage || to.startsWith('/ask')) window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (path !== here()) window.history.replaceState(null, '', path);
    const onPop = () => setPath(modernise(here()));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // Runs once: later changes go through go()
    // eslint-disable-next-line
  }, []);

  const page = path.split('?')[0];

  // Keep the compare link shareable
  useEffect(() => {
    if (page !== '/compare') return;
    const to = picks.length ? `/compare?ids=${picks.join(',')}` : '/compare';
    if (to !== here()) {
      window.history.replaceState(null, '', to);
      setPath(to);
    }
  }, [page, picks]);

  // Tell screen readers where they landed
  const first = React.useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }, [page]);

  useEffect(() => writeIds(getSavedProductsStorageKey(user.id), saved), [saved, user.id]);
  useEffect(() => writeIds(getComparisonStorageKey(user.id), picks), [picks, user.id]);

  const site = useMemo(
    () => ({
      go, path, saved, picks,
      toggleSaved: (id: string) => setSaved(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id])),
      togglePick: (id: string) => setPicksState(s => (s.includes(id) ? s.filter(x => x !== id) : getProduct(s[0])?.category === getProduct(id)?.category ? [...s, id].slice(-MAX_PICKS) : [id])),
      setPicks: (ids: string[]) => setPicksState(oneKind(ids)),
    }),
    [go, path, saved, picks]
  );

  const product = page.startsWith('/product/') ? getProduct(page.split('/')[2]) : undefined;

  return (
    <Site.Provider value={site}>
      <div className="site">
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">
          {page === '/' ? <Home />
            : page === '/products' ? <Products />
            : product ? <ProductPage key={product.id} product={product} />
            : page === '/compare' ? <Compare />
            : page === '/saved' ? <Saved userName={user.name} isGuest={user.isGuest} onProfile={() => setModal('profile')} />
            : page === '/ask' ? <Ask />
            : page === '/how-it-works' ? <HowItWorks />
            : page === '/photo-credits' ? <Credits />
            : <NotFound />}
        </main>
        <Footer />
        <Tray />
      </div>

      <ListDialog
        open={modal === 'profile'}
        onClose={() => setModal(null)}
        onChange={u => {
          // Load the new list before switching the key, so one person's list never lands in another's
          setSaved(readIds(getSavedProductsStorageKey(u.id)));
          setPicksState(readIds(getComparisonStorageKey(u.id)));
          setUser(u);
        }}
      />
    </Site.Provider>
  );
};
