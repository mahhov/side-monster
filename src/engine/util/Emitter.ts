type Listener = (...args: any[]) => void;

export class Emitter {
  private listeners: Record<string, Listener[]> = {};

  addListener(event: string, handler: Listener) {
    this.listeners[event] ||= [];
    this.listeners[event].push(handler);
  }

  emit(event: string, ...args: any[]) {
    this.listeners[event]?.forEach(handler => handler(...args));
  }
}
