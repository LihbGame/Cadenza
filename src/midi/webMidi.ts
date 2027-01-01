// Lightweight Web MIDI API connector for real USB / Bluetooth MIDI pianos

export interface MidiConnectionState {
  supported: boolean;
  connected: boolean;
  deviceNames: string[];
}

export interface MidiHandlers {
  onNoteOn: (midi: number, velocity: number) => void;
  onNoteOff: (midi: number) => void;
  onSustainChange?: (active: boolean) => void;
  onStateChange?: (state: MidiConnectionState) => void;
}

export async function connectWebMidi(handlers: MidiHandlers): Promise<() => void> {
  const nav = navigator as Navigator & {
    requestMIDIAccess?: () => Promise<MIDIAccess>;
  };

  if (typeof nav.requestMIDIAccess !== 'function') {
    handlers.onStateChange?.({ supported: false, connected: false, deviceNames: [] });
    return () => {};
  }

  try {
    const access = await nav.requestMIDIAccess();

    const bindInputs = () => {
      const names: string[] = [];
      access.inputs.forEach((input) => {
        if (input.state === 'connected') {
          names.push(input.name || 'MIDI Piano');
        }
        input.onmidimessage = (event: MIDIMessageEvent) => {
          const data = event.data;
          if (!data || data.length < 2) return;
          const status = data[0] & 0xf0;
          const d1 = data[1];
          const d2 = data.length > 2 ? data[2] : 0;

          if (status === 0x90 && d2 > 0) {
            handlers.onNoteOn(d1, d2 / 127);
          } else if (status === 0x80 || (status === 0x90 && d2 === 0)) {
            handlers.onNoteOff(d1);
          } else if (status === 0xb0 && d1 === 64) {
            handlers.onSustainChange?.(d2 >= 64);
          }
        };
      });

      handlers.onStateChange?.({
        supported: true,
        connected: names.length > 0,
        deviceNames: names,
      });
    };

    bindInputs();
    access.onstatechange = bindInputs;

    return () => {
      access.onstatechange = null;
      access.inputs.forEach((input) => {
        input.onmidimessage = null;
      });
    };
  } catch {
    handlers.onStateChange?.({ supported: true, connected: false, deviceNames: [] });
    return () => {};
  }
}
