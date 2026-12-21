// The visitor interface: the one seam every stop uses for the visitor's data.
// Design: docs/intent/journey/visitor/visitor-design.md
//
// This version keeps everything in page memory. A server-backed version would
// implement the same `Visitor` interface; stops already update from `watch`,
// so they would not change.
import { checkName, type NameRule } from './name-rules';
import { maskName } from './mask';

export const GUEST = 'Guest';

export interface VisitorData {
  /** Today's local date at page load, as YYYY-MM-DD. */
  journeyDate: string;
  started: boolean;
  /** The visitor's name, or Guest while unset. */
  name: string;
  maskedName: string;
}

export type SubmitResult = { ok: true } | { ok: false; rule: NameRule };

export interface Visitor {
  read(): VisitorData;
  start(): void;
  submitName(raw: string): SubmitResult;
  chooseGuest(): void;
  watch(onChange: (data: VisitorData) => void): () => void;
}

function localDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// @spec JOURNEY-VISITOR-DATA-001, JOURNEY-VISITOR-DATA-002, JOURNEY-VISITOR-DATA-003, JOURNEY-VISITOR-DATA-004, JOURNEY-VISITOR-DATA-005, JOURNEY-VISITOR-NAME-007, JOURNEY-VISITOR-API-002, JOURNEY-VISITOR-API-003
export function createVisitor(opts: { now?: () => Date } = {}): Visitor {
  const now = opts.now ?? (() => new Date());
  const journeyDate = localDate(now());
  let started = false;
  let name: string | null = null;
  const watchers = new Set<(data: VisitorData) => void>();

  const read = (): VisitorData => {
    const shown = name ?? GUEST;
    return { journeyDate, started, name: shown, maskedName: maskName(shown) };
  };

  const notify = () => {
    const data = read();
    for (const w of watchers) w(data);
  };

  const setName = (next: string) => {
    if (name === next) return;
    name = next;
    notify();
  };

  return {
    read,
    start() {
      if (started) return;
      started = true;
      notify();
    },
    submitName(raw) {
      const check = checkName(raw);
      if (!check.ok) return { ok: false, rule: check.rule };
      setName(check.name);
      return { ok: true };
    },
    chooseGuest() {
      setName(GUEST);
    },
    watch(onChange) {
      watchers.add(onChange);
      return () => watchers.delete(onChange);
    },
  };
}
