import { useEffect, useState } from 'react';
import { getCutout } from '../lib/cutout';

/** Returns the cut-out portrait URL once ready, or null while pending / on failure. */
export function useCutout(src: string): string | null {
  const [state, setState] = useState<{ src: string; url: string | null }>({ src, url: null });

  useEffect(() => {
    let alive = true;
    getCutout(src).then((url) => {
      if (alive) setState({ src, url });
    });
    return () => {
      alive = false;
    };
  }, [src]);

  return state.src === src ? state.url : null;
}
