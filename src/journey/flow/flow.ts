// Flow: how the visitor moves through the journey.
// Design: docs/intent/journey/flow/flow-design.md
import { openPopup } from './popups';
import { startPill, type Pill } from './pill';
import { stops, gateSettings, isGate, scrollStyle, type ScrollStyle, type StopId, type GateId, type StopDef } from '../stops';
import { resolveScrollBeyond } from './gates';
import { nextCatch, WheelGestures, GESTURE_GAP_MS } from './catch';
import { chooseMode, type ScriptMode } from './modes';
import type { Visitor } from '../visitor/visitor';
import type { StopScene } from '../scene';

/** A glide to a stop's start, and a glide that plays a stop's motion on the way to its landing point. */
const GLIDE_MS = 700;
const GLIDE_THROUGH_MS = 1500;
/** A Step glide to the next stop's catch point, and how much input a Step gesture needs. */
const STEP_MS = 1200;
const STEP_THRESHOLD_PX = 12;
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
    /** Lets a test run the page with the other scroll style. */
    __scrollStyle?: ScrollStyle;
  }
}

// @spec JOURNEY-FLOW-KIND-001, JOURNEY-FLOW-KIND-002, JOURNEY-FLOW-KIND-003, JOURNEY-FLOW-KIND-004, JOURNEY-FLOW-GATE-001, JOURNEY-FLOW-GATE-002, JOURNEY-FLOW-GATE-003, JOURNEY-FLOW-GATE-005, JOURNEY-FLOW-GATE-006, JOURNEY-FLOW-GATE-007, JOURNEY-FLOW-GATE-008, JOURNEY-FLOW-GATE-011, JOURNEY-FLOW-GATE-014, JOURNEY-FLOW-GATE-015, JOURNEY-FLOW-GATE-016, JOURNEY-FLOW-GATE-018, JOURNEY-FLOW-GATE-019, JOURNEY-FLOW-GATE-021, JOURNEY-FLOW-GATE-023, JOURNEY-FLOW-GATE-024, JOURNEY-FLOW-MODE-003, JOURNEY-FLOW-MODE-004, JOURNEY-FLOW-MODE-005, JOURNEY-FLOW-RESIZE-001, JOURNEY-FLOW-POPUP-004, JOURNEY-FLOW-LOAD-001, JOURNEY-FLOW-LOAD-006, JOURNEY-FLOW-RELOAD-001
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
  let pill: Pill | null = null;

  // ---- geometry ------------------------------------------------------------

  const top = (s: Stop) => s.el.getBoundingClientRect().top + window.scrollY;
  const height = (s: Stop) => s.el.offsetHeight;
  const vh = () => window.innerHeight;
  /** The furthest scroll position that keeps the visitor within a stop. */
  const style: ScrollStyle = window.__scrollStyle ?? scrollStyle;
  const stepping = () => mode === 'full' && style === 'step';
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

  /**
   * A hold stop's interaction is done: complete its gate. Only the calendar's moves the
   * visitor on; after the chat the visitor scrolls on when ready, and the pill says so.
   * @spec JOURNEY-FLOW-GATE-024
   */
  function completeGate(id: GateId) {
    markCompleted(id);
    pill?.refresh();
    if (id !== 'calendar') return;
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
  /** Where the glide in progress is heading. */
  let glideTarget: number | null = null;
  function cancelGlide() {
    if (glide !== null) cancelAnimationFrame(glide);
    glide = null;
    glideTarget = null;
  }
  /** Glide to `y`. A Step glide starts fast and slows into the stop; others ease in and out. */
  function glideTo(y: number, ms: number, startFast = false) {
    cancelGlide();
    glideTarget = y;
    if (mode === 'reduced') {
      window.scrollTo(0, y);
      return;
    }
    const from = window.scrollY;
    const start = performance.now();
    const ease = startFast
      ? (t: number) => 1 - Math.pow(1 - t, 3)
      : (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      window.scrollTo(0, from + (y - from) * ease(t));
      glide = t < 1 ? requestAnimationFrame(step) : null;
      if (glide === null) glideTarget = null;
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

  /**
   * A downward gesture starting at an uncompleted gate's hold point: tell that stop, so it
   * can say what is needed. Called once per gesture.
   * @spec JOURNEY-FLOW-GATE-023
   */
  function triedToContinue(dir: 1 | -1) {
    if (dir < 0) return;
    const held = list.find((s) => isGate(s.id) && !resolveScrollBeyond(s.id, gateSettings[s.id], completed[s.id]).allow);
    if (held && Math.abs(window.scrollY - maxWithin(held)) <= 2) held.scene.blocked?.();
  }

  // ---- catch points: one scroll gesture goes at most to the next stop ------------

  /** Every stop's catch point, in page coordinates. */
  function catchPoints(): number[] {
    return list.map((s) =>
      s.kind === 'hold' ? maxWithin(s) : Math.ceil(top(s) + (s.catchAt ?? 0) * Math.max(0, height(s) - vh())),
    );
  }

  /**
   * The visitor's current scroll gesture: its direction, the catch point it stops on, and
   * until when it lasts. Only wheel, touch and key input start one, so a scrollbar drag,
   * flow's own glide and find in page are never caught; reduced motion has no catch points.
   * @spec JOURNEY-FLOW-CATCH-006, JOURNEY-FLOW-CATCH-007, JOURNEY-FLOW-CATCH-008, JOURNEY-FLOW-CATCH-009
   */
  const gesture = { dir: 0 as 0 | 1 | -1, bound: null as number | null, until: 0 };
  function startGesture(dir: 1 | -1) {
    gesture.dir = dir;
    gesture.bound = mode === 'full' ? nextCatch(catchPoints(), window.scrollY, dir) : null;
    extendGesture();
  }
  function extendGesture() {
    gesture.until = performance.now() + GESTURE_GAP_MS;
  }
  /** Turning around inside a gesture aims it at the next catch point the other way. */
  function steer(dir: 1 | -1) {
    if (dir !== gesture.dir) startGesture(dir);
    else extendGesture();
  }
  /** How far the current gesture may move the scroll position: its catch point, then any gate. */
  function furthest(dir: 1 | -1): number {
    const bound = gesture.bound ?? (dir > 0 ? Infinity : -Infinity);
    return dir > 0 ? Math.min(limit(), bound) : bound;
  }
  /**
   * Stop a step of scrolling that would go beyond the gesture's catch point (or a gate):
   * cancel it and land exactly on the point. True when the step was stopped.
   * @spec JOURNEY-FLOW-CATCH-001, JOURNEY-FLOW-CATCH-002, JOURNEY-FLOW-CATCH-004, JOURNEY-FLOW-CATCH-005
   */
  function holdAt(e: Event, dy: number): boolean {
    if (dy === 0) return false;
    const dir = dy > 0 ? 1 : -1;
    const edge = furthest(dir);
    if (dir * (window.scrollY + dy - edge) <= 0) return false;
    e.preventDefault();
    if (dir * (edge - window.scrollY) > 0) window.scrollTo(0, edge);
    return true;
  }

  // ---- the Step style: a deliberate gesture glides one stop ------------------------

  /** The Step gesture in progress: its direction, input so far, and whether it has glided. */
  const stepGesture = { dir: 0 as 0 | 1 | -1, input: 0, stepped: false };
  function newStepGesture() {
    stepGesture.dir = 0;
    stepGesture.input = 0;
    stepGesture.stepped = false;
  }
  /**
   * Glide one stop in `dir`: on from the glide's own target when the glide in progress is
   * heading the same way, otherwise from where the page is; never past an uncompleted gate.
   * @spec JOURNEY-FLOW-CATCH-013, JOURNEY-FLOW-CATCH-016, JOURNEY-FLOW-CATCH-017, JOURNEY-FLOW-CATCH-018, JOURNEY-FLOW-CATCH-019, JOURNEY-FLOW-CATCH-020
   */
  function stepOn(dir: 1 | -1) {
    const y = window.scrollY;
    const ahead = glideTarget !== null && Math.sign(glideTarget - y) === dir;
    let target = nextCatch(catchPoints(), ahead ? glideTarget! : y, dir);
    if (target === null) return;
    if (dir > 0) target = Math.min(target, limit());
    if (dir * (target - y) <= 1 && !ahead) return;
    glideTo(target, STEP_MS, true);
  }
  /**
   * Count a Step gesture's input; the first time it reaches the threshold, glide one stop.
   * @spec JOURNEY-FLOW-CATCH-013, JOURNEY-FLOW-CATCH-014
   */
  function stepInput(dy: number) {
    const dir = dy > 0 ? 1 : -1;
    if (dir !== stepGesture.dir) {
      stepGesture.dir = dir;
      stepGesture.input = 0;
    }
    stepGesture.input += Math.abs(dy);
    if (!stepGesture.stepped && stepGesture.input >= STEP_THRESHOLD_PX) {
      stepGesture.stepped = true;
      stepOn(dir);
    }
  }

  const wheels = new WheelGestures();
  // @spec JOURNEY-FLOW-CATCH-003, JOURNEY-FLOW-CATCH-010, JOURNEY-FLOW-CATCH-015, JOURNEY-FLOW-CATCH-021
  window.addEventListener('wheel', (e) => {
    if (openPopup() || e.ctrlKey) return; // ctrl + wheel is the browser's zoom
    noteInput();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * vh() : e.deltaY;
    if (dy === 0) return;
    const dir = dy > 0 ? 1 : -1;
    // A Step gesture whose glide has finished watches for a fresh swipe merging into its coast.
    const isNew = wheels.feed(dy, performance.now(), stepping() && stepGesture.stepped && glide === null);
    if (isNew) triedToContinue(dir);
    if (stepping()) {
      // The visitor's input never moves the page directly; it only sets off glides.
      e.preventDefault();
      if (isNew) newStepGesture();
      stepInput(dy);
      return;
    }
    cancelGlide();
    if (isNew) startGesture(dir);
    else steer(dir);
    holdAt(e, dy);
  }, { passive: false });

  // A press on the page's scrollbar arrives as a pointer press on the document, so a
  // scrollbar drag counts as the visitor's own input and is held at the gate.
  window.addEventListener('pointerdown', noteInput, { passive: true });

  // A touch gesture runs from finger-down until its momentum has stopped scrolling the page.
  let touchY = 0;
  let touchTold = false;
  window.addEventListener('touchstart', (e) => {
    noteInput();
    touchTold = false;
    if (!stepping()) cancelGlide();
    touchY = e.touches[0]?.clientY ?? 0;
    newStepGesture();
    gesture.dir = 0;
    gesture.bound = null;
    extendGesture();
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    noteInput();
    const y = e.touches[0]?.clientY ?? touchY;
    const dy = touchY - y;
    touchY = y;
    if (dy === 0) return;
    if (!touchTold) {
      touchTold = true;
      triedToContinue(dy > 0 ? 1 : -1);
    }
    if (stepping()) {
      if (e.cancelable) e.preventDefault();
      stepInput(dy);
      return;
    }
    steer(dy > 0 ? 1 : -1);
    if (dy > 0 ? window.scrollY >= furthest(1) - 1 : window.scrollY <= furthest(-1) + 1) e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    // While a popup is open the page behind it stays put. @spec JOURNEY-FLOW-POPUP-003
    if (openPopup()) return;
    const page = vh() * 0.9;
    const delta =
      e.key === 'PageDown' ? page :
      e.key === ' ' ? (e.shiftKey ? -page : page) :
      e.key === 'ArrowDown' ? 40 :
      e.key === 'End' ? Infinity :
      e.key === 'PageUp' ? -page :
      e.key === 'ArrowUp' ? -40 :
      e.key === 'Home' ? -Infinity : 0;
    if (delta === 0) return;
    if (e.key === ' ' && isInteractive(e.target)) return;
    if (isInteractive(e.target) && (e.target as Element).matches('input, textarea, [contenteditable]')) return;
    noteInput();
    // One press, with its repeats while held, is one gesture. @spec JOURNEY-FLOW-CATCH-003
    const dir = delta > 0 ? 1 : -1;
    if (!e.repeat) triedToContinue(dir);
    if (stepping()) {
      e.preventDefault();
      if (!e.repeat) stepOn(dir);
      return;
    }
    cancelGlide();
    if (e.repeat) steer(dir);
    else startGesture(dir);
    holdAt(e, delta);
  });

  /**
   * The catch-point backstop: scrolling the browser does on its own for a gesture (a
   * touch's momentum, a key's smooth scroll) is held on the gesture's catch point.
   * @spec JOURNEY-FLOW-CATCH-002
   */
  function enforceCatch() {
    if (mode !== 'full' || gesture.bound === null || gesture.dir === 0) return;
    if (performance.now() > gesture.until) return;
    extendGesture();
    const b = gesture.bound;
    if (gesture.dir * (window.scrollY - b) > 0) window.scrollTo(0, b);
  }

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
    enforceCatch();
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
  // The pill shows at rest on every stop point but the calendar's, the unanswered chat's and
  // the last stop's; activating it glides one stop, as one Step gesture does.
  if (mode === 'full') {
    pill = startPill({
      points: () =>
        list.flatMap((s, i) => {
          if (s.id === 'calendar' || i === list.length - 1) return [];
          if (isGate(s.id) && !completed[s.id]) return [];
          return [catchPoints()[i]];
        }),
      activate: () => stepOn(1),
    });
  }
  if (mode === 'reduced') {
    for (const s of list) {
      if (s.kind === 'scrubbed') {
        // Each stop's finished picture: where its scene ends, unless the stop names another.
        // @spec JOURNEY-FLOW-MODE-004
        const finished = s.finished ?? 1;
        s.el.dataset.progress = String(finished);
        s.scene.render?.(finished);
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
