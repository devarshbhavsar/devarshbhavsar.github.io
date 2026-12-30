// Chat stop scene: the question's appearance, the conversation, and the beat before moving on.
// Design: docs/intent/journey/chat/chat-design.md
import type { StopScene } from '../../scene';
import content from '../../../content/stops.json';

/** The beat between the agent's reply and moving on, so the reply can be read. */
const REPLY_BEAT_MS = 500;
const wide = () => window.matchMedia('(min-aspect-ratio: 1/1)').matches;

let section: HTMLElement | null = null;
let log: HTMLElement | null = null;
let input: HTMLInputElement | null = null;
let question: HTMLElement | null = null;
let restFrame: number | null = null;
let arrived = false;

/** The live chat window sits in the screen of whichever device shows. */
// @spec JOURNEY-CHAT-DEVICE-003
function placeWindow() {
  if (!section) return;
  const win = section.querySelector<HTMLElement>('[data-chat-window]');
  const screen = section.querySelector<HTMLElement>(`[data-device="${wide() ? 'laptop' : 'phone'}"] .screen-content`);
  if (win && screen && win.parentElement !== screen) screen.append(win);
}

// @spec JOURNEY-CHAT-CONVO-009, JOURNEY-CHAT-CONVO-010
function addBubble(who: 'agent' | 'visitor', text: string): HTMLElement | null {
  if (!log) return null;
  const bubble = document.createElement('p');
  bubble.className = `bubble bubble-${who}`;
  bubble.dataset.bubble = who;
  bubble.textContent = text;
  log.append(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
}

/** Play the squash-and-settle on a bubble, from the start even if it has played before. */
function pop(bubble: HTMLElement) {
  bubble.classList.remove('pop');
  void bubble.offsetWidth; // restart the animation
  bubble.classList.add('pop');
}

/**
 * The visitor tried to scroll on before answering: the agent says what is needed, once at
 * the bottom of the conversation; trying again while it is still the newest bubble makes it
 * pop again instead of adding another.
 * @spec JOURNEY-CHAT-CONVO-014, JOURNEY-CHAT-CONVO-015, JOURNEY-CHAT-CONVO-016, JOURNEY-CHAT-CONVO-017
 */
function nudge() {
  const form = section?.querySelector<HTMLElement>('[data-chat-form]');
  if (!log || !form) return;
  showQuestion(false);
  // The two ways forward flash red. @spec JOURNEY-CHAT-CONVO-017
  form.classList.remove('alert');
  void form.offsetWidth; // restart the flash
  form.classList.add('alert');
  const last = log.lastElementChild as HTMLElement | null;
  if (last?.dataset.nudge !== undefined) {
    pop(last);
    return;
  }
  const bubble = addBubble('agent', content.stops.chat.nudge);
  if (bubble) {
    bubble.dataset.nudge = '';
    pop(bubble);
  }
}

/** The question appears. On a laptop the field takes focus. */
// @spec JOURNEY-CHAT-ARRIVE-002, JOURNEY-CHAT-FOCUS-001, JOURNEY-CHAT-FOCUS-002
function showQuestion(focus: boolean) {
  if (!section || arrived) return;
  arrived = true;
  if (restFrame !== null) cancelAnimationFrame(restFrame);
  restFrame = null;
  delete section.dataset.arrival;
  if (question) pop(question);
  if (focus && wide() && input && document.activeElement !== input) input.focus({ preventScroll: true });
}

/**
 * The event stop's dot has gone into the device as the view panned down: the question
 * appears once the stop has come to rest at its hold point.
 * @spec JOURNEY-CHAT-ARRIVE-002, JOURNEY-CHAT-ARRIVE-003, JOURNEY-CHAT-ARRIVE-005
 */
function arrive(): Promise<void> {
  return new Promise((resolve) => {
    if (!section || arrived) return resolve();
    const el = section;
    const check = () => {
      if (arrived) return resolve();
      // At rest: the stage square in front of the visitor, neither still sliding in from
      // the right (full motion) nor scrolling up into place.
      const r = el.getBoundingClientRect();
      if (Math.abs(r.top) <= 2 && Math.abs(r.left) <= 2) {
        showQuestion(true);
        return resolve();
      }
      restFrame = requestAnimationFrame(check);
    };
    restFrame = requestAnimationFrame(check);
  });
}

/**
 * While the visitor types with an on-screen keyboard covering part of the screen, the whole
 * picture lifts so the field sits in the middle of what is still visible; when the keyboard closes
 * or the field loses focus, it goes back to its place.
 * @spec JOURNEY-CHAT-KEYS-001, JOURNEY-CHAT-KEYS-002, JOURNEY-CHAT-KEYS-003, JOURNEY-CHAT-KEYS-004, JOURNEY-CHAT-KEYS-005
 */
function lift() {
  const stage = section?.querySelector<HTMLElement>('.chat-stage');
  if (!stage) return;
  const vv = window.visualViewport;
  const open = !!vv && !!input && document.activeElement === input && vv.height < window.innerHeight - 1;
  if (!open || !vv || !input) {
    stage.style.removeProperty('--lift');
    delete stage.dataset.lifted;
    return;
  }
  // The conversation settles to the bottom of the chat window, its newest bubble just above the field.
  stage.dataset.lifted = '';
  if (log) log.scrollTop = log.scrollHeight;
  // Where the field would be with the picture in its place: the lift drawn right now, part way
  // through its ease or not, taken off.
  const drawn = parseFloat(getComputedStyle(stage).translate.split(' ')[1]) || 0;
  const r = input.getBoundingClientRect();
  const atRest = r.top + r.height / 2 - drawn;
  stage.style.setProperty('--lift', `${vv.offsetTop + vv.height / 2 - atRest}px`);
}

export const scene: StopScene = {
  // @spec JOURNEY-CHAT-CONVO-003, JOURNEY-CHAT-CONVO-004, JOURNEY-CHAT-CONVO-005, JOURNEY-CHAT-CONVO-006, JOURNEY-CHAT-CONVO-007, JOURNEY-CHAT-CONVO-008, JOURNEY-CHAT-CONVO-011, JOURNEY-CHAT-CONVO-013, JOURNEY-CHAT-ARRIVE-004, JOURNEY-CHAT-ARRIVE-006
  mount(el, { visitor, complete }) {
    section = el;
    el.querySelector('[data-chat-copy]')?.remove();
    for (const a of el.querySelectorAll('[data-noscript-answer]')) a.remove();
    log = el.querySelector<HTMLElement>('[data-chat-log]');
    input = el.querySelector<HTMLInputElement>('[data-chat-name]');
    question = el.querySelector<HTMLElement>('[data-chat-question]');
    placeWindow();
    window.matchMedia('(min-aspect-ratio: 1/1)').addEventListener('change', placeWindow);
    el.addEventListener('focusin', lift);
    el.addEventListener('focusout', () => requestAnimationFrame(lift));
    window.visualViewport?.addEventListener('resize', lift);
    window.visualViewport?.addEventListener('scroll', lift);
    window.addEventListener('resize', lift);

    // In full motion the question waits for the pan to come to rest; in reduced motion it is there from the start.
    if (document.documentElement.dataset.mode === 'full') el.dataset.arrival = 'waiting';
    else arrived = true;

    /**
     * The chat is answered: the agent replies, the field and buttons go away so nothing more
     * can be sent, focus moves to the conversation, and a beat later the stop reports done.
     * @spec JOURNEY-CHAT-CONVO-013
     */
    const finish = (text: string) => {
      addBubble('agent', text);
      el.querySelector('[data-chat-form]')?.remove();
      input = null;
      if (log) {
        log.tabIndex = -1;
        log.focus({ preventScroll: true });
      }
      window.setTimeout(complete, REPLY_BEAT_MS);
    };

    const submit = () => {
      if (!input) return;
      showQuestion(false);
      const raw = input.value;
      const result = visitor.submitName(raw);
      if (raw.trim()) addBubble('visitor', result.ok ? visitor.read().name : raw.trim());
      if (result.ok) {
        finish(content.stops.chat.greeting.replace('{name}', visitor.read().name));
      } else {
        addBubble('agent', content.ui.rejected[result.rule]);
        input.focus({ preventScroll: true });
      }
    };

    el.querySelector('[data-chat-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      submit();
    });
    el.querySelector('[data-chat-guest]')?.addEventListener('click', () => {
      showQuestion(false);
      visitor.chooseGuest();
      addBubble('visitor', content.ui.guest);
      finish(content.stops.chat.greeting.replace('{name}', content.ui.guest));
    });
  },
  play: arrive,
  blocked: nudge,
};
