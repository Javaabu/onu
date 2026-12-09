import "@testing-library/jest-dom/vitest"

import { cleanup } from "@testing-library/react"
import { afterEach, vi } from "vitest"

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute("dir")
  document.documentElement.removeAttribute("lang")
  document.documentElement.className = ""
  document.documentElement.removeAttribute("data-theme")
  document.documentElement.style.colorScheme = ""
})

// jsdom gaps that Radix, cmdk, embla and friends rely on.
if (!window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver

class IntersectionObserverStub {
  root = null
  rootMargin = ""
  thresholds = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.IntersectionObserver ??= IntersectionObserverStub as unknown as typeof IntersectionObserver

Element.prototype.scrollIntoView ??= vi.fn()
Element.prototype.hasPointerCapture ??= vi.fn(() => false)
Element.prototype.setPointerCapture ??= vi.fn()
Element.prototype.releasePointerCapture ??= vi.fn()
window.HTMLElement.prototype.scrollTo ??= vi.fn()

// jsdom implements neither; without these each call prints a "Not implemented" error. Tests that
// need a canvas context spy on getContext.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
window.focus = () => {}
// A frame has its own window (the print frame in src/export/pdf.ts focuses it).
const contentWindow = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow")!
Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
  ...contentWindow,
  get(this: HTMLIFrameElement) {
    const win = contentWindow.get!.call(this) as Window | null
    if (win) win.focus = () => {}
    return win
  },
})
