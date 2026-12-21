// Choosing the presentation mode. Design: flow-design.md § Presentation modes
// The no-script mode is the page's static default (data-mode="noscript" in the
// built HTML) and the loader's fallback; flow itself only picks between these two.

export type ScriptMode = 'full' | 'reduced';

// @spec JOURNEY-FLOW-MODE-001, JOURNEY-FLOW-MODE-002
export function chooseMode(): ScriptMode {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
}
