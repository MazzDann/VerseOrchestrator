/**
 * The desktop shell (branch feat/desktop, desktop/src/preload.cts): its windows carry
 * `window.voDesktop`. There the shell places the output windows and puts them fullscreen itself,
 * keeps one control window and no browser tabs — what only a browser needs is left out.
 */
export const inDesktop = (): boolean =>
  typeof window !== 'undefined' && !!(window as unknown as { voDesktop?: unknown }).voDesktop;

/**
 * «Відкривати вікно показу автоматично» as it stands (1.21.1, F1107): the operator's choice, or —
 * not chosen — on in the desktop app (it opens the window full-screen on the 2nd screen by itself)
 * and off in a browser (a pop-up there waits for a click and the window-management permission).
 */
export const outputAtStartOn = (choice: boolean | null): boolean => choice ?? inDesktop();

/** Does the running shell put a reloaded full-screen output window back full screen (1.25.3)? */
export const reloadKeepsFullscreen = (): boolean =>
  typeof window !== 'undefined' &&
  (window as unknown as { voDesktop?: { reloadKeepsFullscreen?: boolean } }).voDesktop
    ?.reloadKeepsFullscreen === true;

/**
 * Is there a second screen to open the presentation window on? On one screen it would cover the
 * control window (1.25.2, the author: «мало ж тільки на двох»). A browser that doesn't say
 * (Firefox, Safari) is taken to have one: there the operator switched it on.
 */
export const hasSecondScreen = (): boolean =>
  typeof screen === 'undefined' ||
  (screen as unknown as { isExtended?: boolean }).isExtended !== false;

/**
 * «Налаштування — окремим вікном» as it stands (1.24.1, the author): the operator's choice, or — not
 * chosen — a window of their own in the desktop app and the panel in the control window in a browser.
 */
export const settingsWindowOn = (choice: boolean | null): boolean => choice ?? inDesktop();

/**
 * The desktop shell that keeps the settings window hidden (1.26.0-beta.1) shows it again; null elsewhere — a
 * browser, an older shell — where a closed window is gone.
 */
/** 1.27.1 (F1221-06): the running shell keeps a settings window made ahead hidden till it is asked for. */
export const settingsAheadOk = (): boolean =>
  (window as unknown as { voDesktop?: { settingsReady?: boolean } }).voDesktop?.settingsReady ===
    true && showKeptSettings() !== null;

export const showKeptSettings = ():
  | ((box: { x: number; y: number; width: number; height: number }) => Promise<boolean>)
  | null =>
  (
    window as unknown as {
      voDesktop?: { showSettings?: (box: object) => Promise<boolean> };
    }
  ).voDesktop?.showSettings ?? null;

/**
 * «Поступитися екраном» for a video (1.21.0-beta.7, F1024-08): ask the desktop shell to drop this
 * output window's always-on-top (on = true) so the operator's own player can come forward on the
 * 2nd screen, or take the screen back (on = false). The page stays fullscreen; only the always-on-top
 * changes. A no-op in a browser (there the output window leaves fullscreen itself to uncover).
 */
export function desktopOutputYield(on: boolean): void {
  const d = (window as unknown as { voDesktop?: { outputYield?: (on: boolean) => void } })
    .voDesktop;
  d?.outputYield?.(on === true);
}

/**
 * «Звільнити екран» (1.27.0-beta.7, F1205-02): the output windows get out of the way of another program's player, till the
 * next slide or «Вікно показу». False: not the desktop app (a browser can't move its windows), or a shell before it.
 */
/** «Поверх інших вікон» (1.28.0-beta.2): the running shell can be told; false = an older shell (or a browser). */
export function desktopOutputsOnTop(mode?: 'always' | 'yield'): boolean {
  const d = (window as unknown as { voDesktop?: { outputsOnTop?: (m: string) => void } }).voDesktop;
  if (!d?.outputsOnTop) return false;
  if (mode) d.outputsOnTop(mode);
  return true;
}

export function desktopOutputsAside(): boolean {
  const d = (window as unknown as { voDesktop?: { outputsAside?: () => void } }).voDesktop;
  if (!d?.outputsAside) return false;
  d.outputsAside();
  return true;
}

/**
 * A minimized output window asks the desktop shell to come back (F1107-03): something new went on
 * screen, or «Вікно показу» was pressed. Restored without taking the keyboard from the control
 * window, full-screen again. A no-op in a browser and for a window that isn't minimized. `asked` =
 * «Вікно показу»: a window put aside because its screen was unplugged comes back only then.
 */
export function desktopOutputRestore(asked: boolean): void {
  const d = (window as unknown as { voDesktop?: { outputRestore?: (asked: boolean) => void } })
    .voDesktop;
  d?.outputRestore?.(asked);
}

/**
 * A 2nd screen plugged back in (1.24.0-beta.2): the shell returned `n` output windows to it. A no-op
 * outside the app (or in an older shell).
 */
export function onDesktopDisplayBack(cb: (n: number) => void): () => void {
  const d = (
    window as unknown as {
      voDesktop?: { onDisplayBack?: (cb: (n: number) => void) => () => void };
    }
  ).voDesktop;
  return d?.onDisplayBack?.(cb) ?? (() => undefined);
}

/**
 * Control went to the desktop app (1.18.1: the hub's `movedId: 'desktop'` — «Відкрити застосунок»,
 * or the app opened after «Встановити застосунок»): a browser's control window closes itself; a
 * tab the browser keeps (one the user opened) goes to a page that says where the show is.
 */
export function leaveForDesktop(): void {
  if (inDesktop()) return;
  window.close();
  window.setTimeout(() => window.location.replace('/in-app.html'), 400);
}
