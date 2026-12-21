// Popup behavior JavaScript adds on top of the browser's popover: focus moves into
// an open popup and stays there, and the laptop's "tap for more" hint goes away
// once any popup has been opened. Opening, closing (close control, Escape, click
// outside) and returning focus to the control come from the popover itself.
// Design: flow-design.md § Popups; visual-design-design.md § Clickable popup controls
// @spec JOURNEY-FLOW-POPUP-005, JOURNEY-FLOW-POPUP-007, VISUAL-CLICK-003

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** The popup open right now, if any. */
export const openPopup = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-popup]:popover-open');

export function startPopups(): void {
  const invokers = new Map<HTMLElement, HTMLElement>();

  for (const popup of document.querySelectorAll<HTMLElement>('[data-popup]')) {
    // `beforetoggle` fires at once for every opening; `toggle` events are batched, so
    // an open quickly followed by a close can reach `toggle` as a close alone.
    popup.addEventListener('beforetoggle', (e) => {
      if ((e as ToggleEvent).newState !== 'open') return;
      for (const hint of document.querySelectorAll('[data-hint]')) hint.remove();
      const control = document.querySelector<HTMLElement>(`[data-popup-control][popovertarget="${popup.id}"]`);
      if (control) invokers.set(popup, control);
    });
    popup.addEventListener('toggle', (e) => {
      if ((e as ToggleEvent).newState === 'open') {
        if (popup.matches(':popover-open')) popup.querySelector<HTMLElement>('[data-popup-close]')?.focus();
      } else {
        const control = invokers.get(popup);
        if (control && (document.activeElement === document.body || popup.contains(document.activeElement))) {
          control.focus({ preventScroll: true });
        }
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const popup = openPopup();
    if (!popup) return;
    const items = [...popup.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (items.length === 0) return;
    const first = items[0], last = items[items.length - 1];
    const inside = popup.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
      e.preventDefault();
      first.focus();
    }
  });
}
