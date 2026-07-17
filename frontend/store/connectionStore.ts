/**
 * store/connectionStore.ts
 * Holds global connection state for the WebSocket to drive the sync-banner UI.
 */
import { create } from 'zustand';

export type ConnectionStatus = 'offline' | 'connecting' | 'syncing' | 'connected' | 'degraded';

interface ConnectionState {
  status: ConnectionStatus;
  setStatus: (status: ConnectionStatus) => void;
  clearAll: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: 'offline',
  setStatus: (status) => set({ status }),
  clearAll: () => set({ status: 'offline' }),
}));
