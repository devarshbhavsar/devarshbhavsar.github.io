// When the "Scroll to continue" pill shows, and what activating it does.
// Flow supplies the stop points where the pill may show and the step it takes on activation.
// Design: docs/intent/journey/flow/flow-design.md § The scroll-to-continue pill

/** How long the scroll position must rest on a stop point before the pill shows. */
const REST_MS = 400;
/** How close to a stop point counts as on it, in pixels. */
const ON_POINT_PX = 1;

export interface PillOptions {
  /** The stop points where the pill may show right now, in page coordinates. */
  points(): number[];
  /** Move the visitor on one stop. */
  activate(): void;
}

export interface Pill {
  /** Look again at whether the pill should show, as when a gate is completed. */
  refresh(): void;
}

// @spec JOURNEY-FLOW-PILL-001, JOURNEY-FLOW-PILL-002, JOURNEY-FLOW-PILL-003, JOURNEY-FLOW-PILL-004
export function startPill(opts: PillOptions): Pill {
  const el = document.querySelector<HTMLButtonElement>('[data-continue-pill]');
  if (!el) return { refresh() {} };
  let timer: number | null = null;

  const onPoint = () => opts.points().some((p) => Math.abs(window.scrollY - p) <= ON_POINT_PX);
  const hide = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    el.removeAttribute('data-shown');
  };
  /** The page has moved, or what counts as a stop point has changed: hide, and show again once at rest. */
  const refresh = () => {
    hide();
    if (!onPoint()) return;
    timer = window.setTimeout(() => {
      timer = null;
      if (onPoint()) el.setAttribute('data-shown', '');
    }, REST_MS);
  };

  window.addEventListener('scroll', refresh, { passive: true });
  window.addEventListener('resize', refresh);
  el.addEventListener('click', () => {
    hide();
    opts.activate();
  });
  refresh();
  return { refresh };
}
