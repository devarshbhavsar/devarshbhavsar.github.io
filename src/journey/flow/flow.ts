// Flow: how the visitor moves through the journey.
// Design: docs/intent/journey/flow/flow-design.md
import { openPopup } from './popups';
import { stops, gateSettings, isGate, type StopId, type GateId, type StopDef } from '../stops';
import { resolveScrollBeyond } from './gates';
import { chooseMode, type ScriptMode } from './modes';
import type { Visitor } from '../visitor/visitor';
import type { StopScene } from '../scene';

/** A glide to a stop's start, and a glide that plays a stop's motion on the way to its landing point. */
const GLIDE_MS = 700;
const GLIDE_THROUGH_MS = 1500;
/** Scroll events this soon after wheel, touch or key input count as the visitor's own scrolling. */
const INPUT_WINDOW_MS = 1000;
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

interface Stop extends StopDef {
  el: HTMLElement;
  scene: StopScene;
  played: boolean;
}

declare global {
  interface Window {
    /** Set by the page's pre-paint script when the loader has given way to the no-script presentation. */
    __journeyFallback?: boolean;
  }
}

// @spec JOURNEY-FLOW-KIND-001, JOURNEY-FLOW-KIND-002, JOURNEY-FLOW-KIND-003, JOURNEY-FLOW-KIND-004, JOURNEY-FLOW-GATE-001, JOURNEY-FLOW-GATE-002, JOURNEY-FLOW-GATE-003, JOURNEY-FLOW-GATE-005, JOURNEY-FLOW-GATE-006, JOURNEY-FLOW-GATE-007, JOURNEY-FLOW-GATE-008, JOURNEY-FLOW-GATE-009, JOURNEY-FLOW-GATE-010, JOURNEY-FLOW-GATE-011, JOURNEY-FLOW-GATE-014, JOURNEY-FLOW-GATE-015, JOURNEY-FLOW-GATE-016, JOURNEY-FLOW-GATE-018, JOURNEY-FLOW-GATE-019, JOURNEY-FLOW-GATE-020, JOURNEY-FLOW-MODE-003, JOURNEY-FLOW-MODE-004, JOURNEY-FLOW-MODE-005, JOURNEY-FLOW-RESIZE-001, JOURNEY-FLOW-POPUP-004, JOURNEY-FLOW-LOAD-001, JOURNEY-FLOW-LOAD-006, JOURNEY-FLOW-RELOAD-001
export function startFlow(opts: { visitor: Visitor; scenes: Record<StopId, StopScene> }) {
  // After a fallback the page stays in the no-script presentation until reload.
  if (window.__journeyFallback) return;

  const html = document.documentElement;
  const { visitor } = opts;
  // The mode is chosen once, here, and kept until the page is reloaded.
  const mode: ScriptMode = chooseMode();
  html.dataset.mode = mode;

  const list: Stop[] = stops.map((def) => ({
    ...def,
    el: document.querySelector<HTMLElement>(`section[data-stop="${def.id}"]`)!,
    scene: opts.scenes[def.id],
    played: false,
  }));
  const byId = (id: StopId) => list.find((s) => s.id === id)!;
  const completed: Record<GateId, boolean> = { calendar: false, chat: false };

  // ---- geometry ------------------------------------------------------------

  const top = (s: Stop) => s.el.getBoundingClientRect().top + window.scrollY;
  const height = (s: Stop) => s.el.offsetHeight;
  const vh = () => window.innerHeight;
  /** The furthest scroll position that keeps the visitor within a stop. */
  const maxWithin = (s: Stop) => top(s) + height(s) - vh();

  function layout() {
    for (const s of list) {
      if (mode === 'full') {
        s.el.style.height = `${s.kind === 'scrubbed' ? (s.scrollLength ?? 1) * vh() : vh()}px`;
        s.el.style.marginTop = s.startsOnPrevious ? `${-vh()}px` : '';
      } else {
        s.el.style.height = '';
        s.el.style.marginTop = '';
      }
    }
  }

  /** The scroll position the visitor may not pass: the first uncompleted Required gate. */
  function limit(): number {
    for (const s of list) {
      if (isGate(s.id) && !resolveScrollBeyond(s.id, gateSettings[s.id], completed[s.id]).allow) {
        return maxWithin(s);
      }
    }
    return Infinity;
  }

  // ---- gates -----------------------------------------------------------------

  /** Keep keyboard focus from moving past an uncompleted gate, without hiding anything from screen readers. */
  // @spec JOURNEY-FLOW-GATE-002, JOURNEY-FLOW-GATE-004
  function refreshFocus() {
    const gateIndex = list.findIndex((s) => isGate(s.id) && !resolveScrollBeyond(s.id, gateSettings[s.id], completed[s.id]).allow);
    list.forEach((s, i) => {
      const lock = gateIndex !== -1 && i > gateIndex;
      for (const el of s.el.querySelectorAll<HTMLElement>(FOCUSABLE)) {
        if (lock && !el.hasAttribute('data-flow-tabindex')) {
          el.setAttribute('data-flow-tabindex', el.getAttribute('tabindex') ?? '');
          el.setAttribute('tabindex', '-1');
        } else if (!lock && el.hasAttribute('data-flow-tabindex')) {
          const original = el.getAttribute('data-flow-tabindex')!;
          el.removeAttribute('data-flow-tabindex');
          if (original === '') el.removeAttribute('tabindex');
          else el.setAttribute('tabindex', original);
        }
      }
    });
  }

  function markCompleted(id: GateId) {
    completed[id] = true;
    byId(id).el.dataset.gate = 'completed';
    refreshFocus();
  }

  /** A hold stop's interaction is done: complete its gate and move on to the next stop. */
  function completeGate(id: GateId) {
    markCompleted(id);
    const next = list[list.findIndex((s) => s.id === id) + 1];
    if (!next) return;
    // In reduced motion every stop shows its finished picture, so its start is where it lands.
    const landing = mode === 'full' ? next.landing ?? 0 : 0;
    const span = Math.max(1, height(next) - vh());
    // Rounded up, so the scroll position (whole pixels) reaches the landing point rather than stopping just short of it.
    glideTo(Math.ceil(top(next) + landing * span), landing > 0 ? GLIDE_THROUGH_MS : GLIDE_MS);
  }

  // ---- the glide ---------------------------------------------------------------

  let glide: number | null = null;
  function cancelGlide() {
    if (glide !== null) cancelAnimationFrame(glide);
    glide = null;
  }
  function glideTo(y: number, ms: number) {
    cancelGlide();
    if (mode === 'reduced') {
      window.scrollTo(0, y);
      return;
    }
    const from = window.scrollY;
    const start = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      window.scrollTo(0, from + (y - from) * ease(t));
      glide = t < 1 ? requestAnimationFrame(step) : null;
    };
    glide = requestAnimationFrame(step);
  }

  // ---- blocking scroll at a gate ---------------------------------------------

  let lastInput = 0;
  const noteInput = () => {
    lastInput = performance.now();
  };
  const isInteractive = (t: EventTarget | null) =>
    t instanceof Element && !!t.closest('input, textarea, select, button, summary, a, [contenteditable]');

  window.addEventListener('wheel', (e) => {
    if (openPopup()) return;
    noteInput();
    cancelGlide();
    const max = limit();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh() : e.deltaY;
    if (dy > 0 && window.scrollY + dy > max) {
      e.preventDefault();
      if (window.scrollY < max) window.scrollTo(0, max);
    }
  }, { passive: false });

  // A press on the page's scrollbar arrives as a pointer press on the document, so a
  // scrollbar drag counts as the visitor's own input and is held at the gate.
  window.addEventListener('pointerdown', noteInput, { passive: true });

  let touchY = 0;
  window.addEventListener('touchstart', (e) => {
    noteInput();
    cancelGlide();
    touchY = e.touches[0]?.clientY ?? 0;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    noteInput();
    const y = e.touches[0]?.clientY ?? touchY;
    const down = touchY - y > 0;
    if (down && window.scrollY >= limit() - 1) e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    // While a popup is open the page behind it stays put. @spec JOURNEY-FLOW-POPUP-003
    if (openPopup()) return;
    const page = vh() * 0.9;
    const delta =
      e.key === 'PageDown' ? page :
      e.key === ' ' && !e.shiftKey ? page :
      e.key === 'ArrowDown' ? 40 :
      e.key === 'End' ? Infinity : 0;
    if (delta === 0 && !['PageUp', 'ArrowUp', 'Home'].includes(e.key)) return;
    if (e.key === ' ' && isInteractive(e.target)) return;
    if (isInteractive(e.target) && (e.target as Element).matches('input, textarea, [contenteditable]')) return;
    noteInput();
    cancelGlide();
    if (delta === 0) return;
    const max = limit();
    if (window.scrollY + delta > max) {
      e.preventDefault();
      if (window.scrollY < max) window.scrollTo(0, Math.min(max, window.scrollY + delta));
    }
  });

  /**
   * The backstop. Scrolling past an uncompleted gate that follows the visitor's own
   * input is pulled back. Scrolling past it with no recent input is the browser
   * bringing found text into view (find-in-page, or a screen reader's focus): the
   * gate then counts as completed for scrolling and the visitor's data is left alone.
   */
  function enforceGates() {
    const now = performance.now();
    const fromInput = now - lastInput < INPUT_WINDOW_MS;
    if (fromInput) lastInput = now;
    for (const s of list) {
      if (!isGate(s.id) || completed[s.id]) continue;
      const max = maxWithin(s);
      if (window.scrollY <= max + 1) return;
      const beyond = resolveScrollBeyond(s.id, gateSettings[s.id], false);
      if (beyond.allow) {
        // Scroll past: take the default choice, without a glide.
        if (beyond.complete === 'start-journey') visitor.start();
        if (beyond.complete === 'guest') visitor.chooseGuest();
        markCompleted(s.id);
      } else if (fromInput) {
        window.scrollTo(0, max);
        return;
      } else {
        markCompleted(s.id);
      }
    }
  }

  // ---- progress, hold stops, panels ------------------------------------------

  function updateScenes() {
    const y = window.scrollY;
    for (const s of list) {
      if (s.kind === 'scrubbed' && mode === 'full') {
        const span = Math.max(1, height(s) - vh());
        const p = Math.min(1, Math.max(0, (y - top(s)) / span));
        s.el.dataset.progress = String(Math.round(p * 1000) / 1000);
        s.scene.render?.(p);
      }
      if (s.kind === 'hold' && !s.played) {
        const r = s.el.getBoundingClientRect();
        if (r.top <= vh() / 2 && r.bottom > vh() / 2) playHold(s);
      }
    }
  }

  function playHold(s: Stop) {
    s.played = true;
    if (mode === 'reduced' || !s.scene.play) {
      s.el.dataset.hold = 'done';
      return;
    }
    s.el.dataset.hold = 'playing';
    s.scene.play().then(() => {
      s.el.dataset.hold = 'done';
    });
  }

  // ---- resizing ---------------------------------------------------------------

  /** Where the visitor is, as a stop and a fraction through it, so a resize can put them back. */
  let anchor = { id: 'calendar' as StopId, fraction: 0 };
  function noteAnchor() {
    const y = window.scrollY;
    const mid = y + vh() / 2;
    const s = list.find((st) => top(st) <= mid && top(st) + height(st) > mid) ?? list[0];
    const span = Math.max(1, height(s) - vh());
    anchor = { id: s.id, fraction: Math.min(1, Math.max(0, (y - top(s)) / span)) };
  }

  let resizeFrame: number | null = null;
  window.addEventListener('resize', () => {
    if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
    const saved = anchor;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = null;
      layout();
      const s = byId(saved.id);
      // Rounded up: Safari keeps scroll positions in whole pixels, and rounding down could leave
      // the visitor just short of a point a scene changes at (such as where the laptop settles).
      window.scrollTo(0, Math.ceil(top(s) + saved.fraction * Math.max(1, height(s) - vh())));
      noteAnchor();
      updateScenes();
    });
  });

  // ---- wiring -----------------------------------------------------------------

  window.addEventListener('scroll', () => {
    enforceGates();
    if (resizeFrame === null) noteAnchor();
    updateScenes();
  }, { passive: true });

  for (const s of list) {
    s.scene.mount(s.el, {
      visitor,
      complete: () => {
        if (isGate(s.id)) completeGate(s.id);
      },
    });
  }

  layout();
  refreshFocus();
  if (mode === 'reduced') {
    for (const s of list) {
      if (s.kind === 'scrubbed') {
        s.el.dataset.progress = '1';
        s.scene.render?.(1);
      }
    }
  }

  // Every load starts at the top, on the calendar, whatever the browser remembers.
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  noteAnchor();
  updateScenes();
  html.setAttribute('data-ready', '');
}
