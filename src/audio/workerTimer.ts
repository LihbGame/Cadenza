/**
 * Drift-resistant Web Worker interval timer for Web Audio lookahead scheduling.
 * Runs off the UI thread so Chromium rAF/layout spikes or backgrounding never stall ticks.
 * Falls back transparently to window.setInterval if Blob Workers are unavailable.
 */
export function startAudioTimer(onTick: () => void, intervalMs = 25): () => void {
  if (typeof window === 'undefined') return () => {};

  try {
    const workerCode = `
      let timerId = null;
      self.onmessage = function(e) {
        if (e.data && e.data.cmd === 'start') {
          if (timerId !== null) clearInterval(timerId);
          timerId = setInterval(function() { self.postMessage(0); }, e.data.ms || 25);
        } else if (e.data && e.data.cmd === 'stop') {
          if (timerId !== null) clearInterval(timerId);
          timerId = null;
        }
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    worker.onmessage = () => onTick();
    worker.postMessage({ cmd: 'start', ms: intervalMs });

    return () => {
      try {
        worker.postMessage({ cmd: 'stop' });
        worker.terminate();
      } catch {}
      URL.revokeObjectURL(url);
    };
  } catch {
    const id = window.setInterval(onTick, intervalMs);
    return () => window.clearInterval(id);
  }
}
