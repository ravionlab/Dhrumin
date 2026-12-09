import { useState } from 'react';

const KEY = 'boot-played';

/**
 * True only on the first homepage load of a browser session, so the hero's
 * boot sequence plays once and never gets in the way on return visits.
 */
export function useBootOnce(): boolean {
  const [boot] = useState(() => {
    try {
      if (sessionStorage.getItem(KEY)) return false;
      sessionStorage.setItem(KEY, '1');
      return true;
    } catch {
      return false; // storage blocked — skip the intro rather than replay it forever
    }
  });
  return boot;
}
