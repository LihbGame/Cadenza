import { ActiveNoteVisual } from '../types/music';

export interface LiveVisualSnapshot {
  autoActiveNotes: Map<number, ActiveNoteVisual>;
  activeNoteIds: Set<string>;
  version: number;
}

type Listener = (snapshot: LiveVisualSnapshot) => void;

/**
 * Ultra-lightweight out-of-band visual state bus for 60fps auto-playback.
 * Allows App.tsx to publish active playback notes with ZERO root React re-renders:
 * - VirtualPiano subscribes locally (only the 2–3 struck keys update!)
 * - SheetMusicView reads activeNoteIds imperatively in its 60fps SVG highlight pool (0 React renders!)
 * - FallingNotesCanvas reads active notes directly inside its WebGL2 render loop (0 React renders!)
 */
class LiveVisualBus {
  private snapshot: LiveVisualSnapshot = {
    autoActiveNotes: new Map(),
    activeNoteIds: new Set(),
    version: 0,
  };
  private listeners = new Set<Listener>();

  public getSnapshot(): LiveVisualSnapshot {
    return this.snapshot;
  }

  public publish(autoActiveNotes: Map<number, ActiveNoteVisual>, activeNoteIds: Set<string>) {
    this.snapshot = {
      autoActiveNotes,
      activeNoteIds,
      version: this.snapshot.version + 1,
    };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  public clear() {
    if (this.snapshot.autoActiveNotes.size === 0 && this.snapshot.activeNoteIds.size === 0) return;
    this.publish(new Map(), new Set());
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const liveVisualBus = new LiveVisualBus();
