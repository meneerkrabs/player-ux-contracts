// SPDX-License-Identifier: MIT
export interface BackOwnerStack {
  register(handler: () => boolean): () => void;
  dispatch(): boolean;
}

export function createBackOwnerStack(): BackOwnerStack {
  const handlers = new Map<symbol, () => boolean>();
  return {
    register(handler) {
      const id = Symbol();
      handlers.set(id, handler);
      return () => { handlers.delete(id); };
    },
    dispatch() {
      // New registrations apply to the next press; removals apply immediately.
      for (const id of Array.from(handlers.keys()).reverse()) {
        try {
          if (handlers.get(id)?.()) return true;
        } catch {
          // A broken layer must not block navigation underneath it.
        }
      }
      return false;
    },
  };
}
