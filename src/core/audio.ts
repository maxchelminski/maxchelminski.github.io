interface AudioGraph {
  readonly ctx: AudioContext;
  readonly masterGain: GainNode;
  readonly windFilter: BiquadFilterNode;
}

type AudioState =
  | { readonly kind: 'uninitialized' }
  | { readonly kind: 'muted'; readonly graph: AudioGraph }
  | { readonly kind: 'active'; readonly graph: AudioGraph };

export interface AmbientAudio {
  readonly toggle: () => boolean;
  readonly update: (time: number) => void;
  readonly playTone: (freq?: number, duration?: number, volume?: number) => void;
}

function createAudioGraph(): AudioGraph {
  const ctx = new AudioContext();
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.0001;
  masterGain.connect(ctx.destination);

  const bufferSize = ctx.sampleRate * 3;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    lastOut = (lastOut + 0.025 * (Math.random() * 2 - 1)) / 1.025;
    data[i] = lastOut * 2.4;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 260;
  windFilter.Q.value = 1.4;

  const windGain = ctx.createGain();
  windGain.gain.value = 0.14;
  noise.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);
  noise.start();

  const drones: readonly (readonly [number, number])[] = [
    [55, 0.032],
    [82.41, 0.015],
  ];
  for (const [freq, level] of drones) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
  }

  return { ctx, masterGain, windFilter };
}

export function createAmbientAudio(): AmbientAudio {
  let state: AudioState = { kind: 'uninitialized' };

  return {
    toggle(): boolean {
      if (state.kind === 'active') {
        const { ctx, masterGain } = state.graph;
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        state = { kind: 'muted', graph: state.graph };
        return false;
      }

      const graph = state.kind === 'uninitialized' ? createAudioGraph() : state.graph;
      if (graph.ctx.state === 'suspended') {
        void graph.ctx.resume();
      }
      graph.masterGain.gain.cancelScheduledValues(graph.ctx.currentTime);
      graph.masterGain.gain.setTargetAtTime(0.75, graph.ctx.currentTime, 0.45);
      state = { kind: 'active', graph };
      return true;
    },

    update(time: number): void {
      if (state.kind !== 'active') return;
      const { ctx, windFilter } = state.graph;
      const targetFreq = 220 + Math.sin(time * 0.23) * 85 + Math.sin(time * 0.57) * 35;
      windFilter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.15);
    },

    playTone(freq = 440, duration = 0.28, volume = 0.05): void {
      if (state.kind !== 'active') return;
      const { ctx, masterGain } = state.graph;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    },
  };
}
