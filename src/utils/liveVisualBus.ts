import { ActiveNoteVisual } from '../types/music';

export interface LiveVisualSnapshot {
  autoActiveNotes: Map<number, ActiveNoteVisual>;
  activeNoteIds: Set<string>;
  autoSustainActive: boolean;
  version: number;
}

type Listener = (snapshot: LiveVisualSnapshot) => void;

/**
 * Ultra-lightweight out-of-band visual state bus for 60fps auto-playback.
 * Allows App.tsx to publish active playback notes & live pedal state with ZERO root React re-renders:
 * - VirtualPiano subscribes locally (only the 2–3 struck keys + pedal lamp update!)
 * - SheetMusicView reads activeNoteIds imperatively in its 60fps SVG highlight pool (0 React renders!)
 * - FallingNotesCanvas reads active notes directly inside its WebGL2 render loop (0 React renders!)
 */
class LiveVisualBus {
  private snapshot: LiveVisualSnapshot = {
    autoActiveNotes: new Map(),
    activeNoteIds: new Set(),
    autoSustainActive: false,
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
      autoSustainActive: this.snapshot.autoSustainActive,
      version: this.snapshot.version + 1,
    };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  public setAutoSustain(active: boolean) {
    if (this.snapshot.autoSustainActive === active) return;
    this.snapshot = {
      ...this.snapshot,
      autoSustainActive: active,
      version: this.snapshot.version + 1,
    };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  public clear() {
    if (
      this.snapshot.autoActiveNotes.size === 0 &&
      this.snapshot.activeNoteIds.size === 0 &&
      !this.snapshot.autoSustainActive
    ) {
      return;
    }
    this.snapshot = {
      autoActiveNotes: new Map(),
      activeNoteIds: new Set(),
      autoSustainActive: false,
      version: this.snapshot.version + 1,
    };
    this.listeners.forEach((fn) => fn(this.snapshot));
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const liveVisualBus = new LiveVisualBus();
