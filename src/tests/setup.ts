import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

class ResizeObserverMock implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

afterEach(() => {
  window.localStorage.clear();
});
