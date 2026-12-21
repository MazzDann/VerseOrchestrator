import { useSettings } from '../settingsStore';
import { desktopOutputsOnTop } from './desktop';

/**
 * «Поверх інших вікон» (1.28.0-beta.2, F1221-05/07): the control window tells the desktop shell whether its full-screen
 * outputs stay above all or give way to other programs — at its start and at every change (a change in the /settings
 * window reaches this window by the storage event's rehydrate). Not a React effect: the control page's effect order
 * is a contract (vo-sync).
 */
export function startOutputsOnTop(): void {
  if (!desktopOutputsOnTop()) return; // a browser, or a shell that can't be told
  let sent = useSettings.getState().outputOnTop;
  desktopOutputsOnTop(sent);
  useSettings.subscribe((s) => {
    if (s.outputOnTop === sent) return;
    sent = s.outputOnTop;
    desktopOutputsOnTop(sent);
  });
}
