import { useEffect, useState } from 'react';

const REFRESH_MS = 60_000;

/**
 * 待机与修行录页用的「现在」：每分钟、以及每次切回前台时刷新。
 *
 * 应用常驻后台过夜时，页面不会自己重渲染，「今天」、道心与心魔倒计时会停在昨天。
 */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const id = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return now;
}
