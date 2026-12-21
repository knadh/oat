// oat - Base Web Component Class
// Provides lifecycle management, event handling, and utilities.

export class OtBase extends HTMLElement {
  #initialized = false;

  // Called when element is added to DOM.
  connectedCallback() {
    if (this.#initialized) return;

    // Wait for DOM to be ready.
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.#setup(), { once: true });
    } else {
      this.#setup();
    }
  }

  // Private setup to ensure that init() is only called once.
  #setup() {
    if (this.#initialized) return;
    this.#initialized = true;
    this.init();
  }

  // Called when element is removed from DOM.
  disconnectedCallback() {
    this.cleanup();
  }

  // Override in subclass for cleanup logic.
  cleanup() { }

  // Central event handler - enables automatic cleanup.
  // Usage: element.addEventListener('click', this)
  handleEvent(event) {
    const handler = this[`on${event.type}`];
    if (handler) handler.call(this, event);
  }

  // Given a keyboard event (left, right, home, end), the current selection idx
  // and the list of items, return the 0-n index of the next/previous item
  // for doing a roving keyboard nav.
  keyNav(event, idx, items, prevKey, nextKey, homeEnd = false) {
    const { key } = event;
    const len = items.length;
    let step = 0;

    if (key === nextKey) {
      step = 1;
    } else if (key === prevKey) {
      step = -1;
    } else if (homeEnd && key === 'Home') {
      [idx, step] = [-1, 1];
    } else if (homeEnd && key === 'End') {
      [idx, step] = [len, -1];
    }
    if (!step) return -1;

    event.preventDefault();
    for (let i = 1; i <= len; i++) {
      const next = (idx + i * step + len) % len;
      if (!items[next].disabled) return next;
    }

    return -1;
  }

  // Emit a custom event.
  emit(name, detail = null) {
    return this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail
    }));
  }

  // Generate a unique ID string.
  uid() {
    return Math.random().toString(36).slice(2, 10);
  }
}

// Polyfill for command/commandfor (Safari)
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', e => {
    const btn = e.target.closest('button[commandfor]');
    if (!btn) return;

    const target = document.getElementById(btn.getAttribute('commandfor'));
    if (!target) return;

    const command = btn.getAttribute('command') || 'toggle';

    if (target instanceof HTMLDialogElement) {
      if (command === 'show-modal') target.showModal();
      else if (command === 'close') target.close();
      else target.open ? target.close() : target.showModal();
    }
  });
}

// Shim to prevent dialog backdrop clicks from bleeding to the element below
// the click on touch devices.
document.addEventListener('touchstart', e => {
  if (e.target instanceof HTMLDialogElement) {
    e.preventDefault();

    // Only close when `closedby` is set properly.
    if (e.target.getAttribute('closedby') === 'any') e.target.close();
  }
}, { passive: false });
