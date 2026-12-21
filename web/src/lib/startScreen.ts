/**
 * «Після запуску» (1.28.0-beta.1, F1221-01): whether the control window that leads now is the app's start —
 * not a reload of the control window, a second one, or a handover to another browser in the same run.
 * The server's `boot` (a new id at each start, /api/health) is remembered in localStorage: a boot this
 * origin has not led under yet = a start — but never in a tab that led already (sessionStorage, kept over a
 * reload): «Перезапустити» or a clone's update restarts the server mid-show and reloads the page (review).
 * Without a server (a static build) the tab is the run: a tab that has not led yet = a start.
 */

export const KEY_STARTED_BOOT = 'vo:started-boot';
export const KEY_TAB_STARTED = 'vo:tab-started';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** True once per server start (or per tab without a server); remembers the answer. */
export function firstAfterStart(boot: string | null, local: Store, session: Store): boolean {
  try {
    const tabLed = session.getItem(KEY_TAB_STARTED) != null;
    session.setItem(KEY_TAB_STARTED, '1');
    if (!boot) return !tabLed;
    const was = local.getItem(KEY_STARTED_BOOT);
    local.setItem(KEY_STARTED_BOOT, boot);
    return !tabLed && was !== boot;
  } catch {
    return false; // private mode, a full quota: keep what is on screen
  }
}

/** The server's start id, or null without one (a static build, a stopped server). */
async function serverBoot(): Promise<string | null> {
  try {
    const r = await fetch('/api/health', { cache: 'no-store', signal: AbortSignal.timeout(2000) });
    const j = (r.ok ? await r.json() : null) as { ok?: unknown; boot?: unknown } | null;
    return j?.ok === true && typeof j.boot === 'string' ? j.boot : null;
  } catch {
    return null;
  }
}

/** Whether the app has just started (see the module's comment). */
export async function appJustStarted(): Promise<boolean> {
  return firstAfterStart(await serverBoot(), localStorage, sessionStorage);
}
