/**
 * Create a screen reader announcer element.
 * This element is visually hidden but announced by screen readers.
 */
export function createAnnouncer(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("aria-live", "polite");
  el.setAttribute("role", "status");
  el.setAttribute("aria-atomic", "true");
  el.setAttribute(
    "style",
    "position: absolute; left: 0; top: 0; clip: rect(0 0 0 0); clip-path: inset(50%); overflow: hidden; white-space: nowrap; width: 1px; height: 1px;"
  );
  return el;
}

/**
 * Announce a message to screen readers.
 * @param announcer - The announcer element created by createAnnouncer()
 * @param message - The message to announce
 */
export function announce(announcer: HTMLElement, message: string): void {
  // Clear first to ensure re-announcement of same message
  announcer.textContent = "";
  // Small delay to ensure screen reader picks up the change
  setTimeout(() => {
    announcer.textContent = message;
  }, 50);
}

/**
 * Check if user prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
