import { SyncEvent } from '../types';

/**
 * Ponieważ to środowisko nie obsługuje pełnego serwera Node.js/Socket.io,
 * ta klasa symuluje zachowanie WebSocketów.
 * W prawdziwej aplikacji użyłbyś 'socket.io-client'.
 */
type EventHandler = (event: SyncEvent) => void;

class SocketMock {
  private listeners: EventHandler[] = [];

  connect() {
    console.log('[Socket] Connected to mock server.');
  }

  emit(event: string, payload: any) {
    console.log(`[Socket] Emitting ${event}:`, payload);
    
    // Symulacja opóźnienia sieciowego i broadcastu do innych użytkowników
    // W tym demo, "echo" wraca do nas, żeby pokazać działanie UI
    setTimeout(() => {
      this.notifyListeners({
        type: event as any,
        payload: payload,
        timestamp: Date.now()
      });
    }, 500);
  }

  on(handler: EventHandler) {
    this.listeners.push(handler);
    return () => {
      this.listeners = this.listeners.filter(h => h !== handler);
    };
  }

  private notifyListeners(event: SyncEvent) {
    this.listeners.forEach(l => l(event));
  }
}

export const socket = new SocketMock();