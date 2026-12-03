import { useCallback, useEffect, useState } from 'react';

/**
 * Hash-based routes, so the static build works from any sub-path with no
 * server rewrites: `#/albums`, `#/album/<id>`, `#/places`, `#/tags`.
 */
export type Route =
  | { name: 'albums' }
  | { name: 'album'; id: string }
  | { name: 'places' }
  | { name: 'tags' };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  const [first, ...rest] = path.split('/');
  switch (first) {
    case 'album': {
      const id = decodeURIComponent(rest.join('/'));
      return id ? { name: 'album', id } : { name: 'albums' };
    }
    case 'places':
      return { name: 'places' };
    case 'tags':
      return { name: 'tags' };
    default:
      return { name: 'albums' };
  }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'album':
      return `#/album/${encodeURIComponent(route.id)}`;
    default:
      return `#/${route.name}`;
  }
}

export function useHashRoute(): [Route, (route: Route, opts?: { replace?: boolean }) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next: Route, opts?: { replace?: boolean }) => {
    const href = routeHref(next);
    if (opts?.replace) {
      window.history.replaceState(window.history.state, '', href);
      setRoute(next);
    } else if (window.location.hash !== href) {
      window.location.hash = href;
    }
  }, []);

  return [route, navigate];
}
