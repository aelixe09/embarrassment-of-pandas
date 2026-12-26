/* Impressions of what pandas say, made on the spot. No recordings, and nothing
   to download. Sounds only play when somebody presses for them. */

export type Voice = "Bleat" | "Honk" | "Bark" | "Squeal" | "Chomp" | "Chirp";

type Note = {
  /** When it starts, and how long it lasts, in seconds. */
  at: number;
  long: number;
  wave: OscillatorType;
  /** Pitch in Hz, spread evenly over the note. */
  pitch: readonly number[];
  /** How a mouth shapes it: frequencies that come through best. */
  mouth: readonly number[];
  /** Wobbles per second, and how strong they are. */
  wobble?: readonly [speed: number, depth: number];
  /** Breath, from 0 to 1. */
  breath?: number;
  loud?: number;
};

const VOICES: Record<Voice, readonly Note[]> = {
  Bleat: [
    {
      at: 0,
      long: 0.95,
      wave: "sawtooth",
      pitch: [330, 440, 430, 400, 340],
      mouth: [750, 1500, 2600],
      wobble: [11, 34],
    },
  ],
  Honk: [0, 0.34].map((at) => ({
    at,
    long: 0.24,
    wave: "sawtooth",
    pitch: [250, 215, 175],
    mouth: [420, 1050],
    breath: 0.1,
  })),
  Bark: [0, 0.27].map((at) => ({
    at,
    long: 0.15,
    wave: "sawtooth",
    pitch: [330, 250, 130],
    mouth: [560, 1200],
    breath: 0.5,
    loud: 1.3,
  })),
  Squeal: [
    { at: 0, long: 0.62, wave: "triangle", pitch: [820, 1500, 1620, 1050], mouth: [1400, 2800], wobble: [15, 45] },
  ],
  Chomp: [0, 0.13, 0.26, 0.39, 0.52].map((at) => ({
    at,
    long: 0.045,
    wave: "triangle",
    pitch: [900, 420],
    mouth: [2100, 3400],
    breath: 1,
    loud: 1.4,
  })),
  Chirp: [0, 0.17, 0.34].map((at) => ({
    at,
    long: 0.11,
    wave: "sine",
    pitch: [1150, 1900, 1550],
    mouth: [1500],
    loud: 1.2,
  })),
};

/** Put a voice on an audio context. Returns how many seconds it takes. */
export function perform(voice: Voice, ctx: BaseAudioContext, start: number) {
  const out = ctx.createDynamicsCompressor();
  const volume = ctx.createGain();
  volume.gain.value = 0.5;
  volume.connect(out).connect(ctx.destination);

  let end = 0;
  for (const { at, long, wave, pitch, mouth, wobble, breath = 0, loud = 1 } of VOICES[voice]) {
    const t = start + at;
    end = Math.max(end, at + long);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(loud, t + Math.min(0.03, long / 3));
    envelope.gain.setValueAtTime(loud, t + long * 0.6);
    envelope.gain.linearRampToValueAtTime(0, t + long);
    envelope.connect(volume);

    const throat = ctx.createGain();
    for (const frequency of mouth) {
      const shape = ctx.createBiquadFilter();
      shape.type = "bandpass";
      shape.frequency.value = frequency;
      shape.Q.value = 3.5;
      throat.connect(shape).connect(envelope);
    }

    const cords = ctx.createOscillator();
    cords.type = wave;
    cords.frequency.setValueCurveAtTime(new Float32Array(pitch), t, long);
    const voiced = ctx.createGain();
    voiced.gain.value = 1 - breath * 0.6;
    cords.connect(voiced).connect(throat);
    cords.start(t);
    cords.stop(t + long);

    if (wobble) {
      const [speed, depth] = wobble;
      const shake = ctx.createOscillator();
      shake.frequency.value = speed;
      const amount = ctx.createGain();
      amount.gain.value = depth;
      shake.connect(amount).connect(cords.frequency);
      const flutter = ctx.createGain();
      flutter.gain.value = 0.4;
      shake.connect(flutter).connect(voiced.gain);
      shake.start(t);
      shake.stop(t + long);
    }
    if (breath) {
      const air = ctx.createBufferSource();
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * long), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      air.buffer = buffer;
      const amount = ctx.createGain();
      amount.gain.value = breath;
      air.connect(amount).connect(throat);
      air.start(t);
    }
  }
  return end;
}

let context: AudioContext | undefined;

/** Say it out loud. Returns how many seconds it takes, also where there is no sound. */
export function speak(voice: Voice) {
  try {
    context ??= new AudioContext();
    void context.resume();
    return perform(voice, context, context.currentTime + 0.03);
  } catch {
    return 0.6;
  }
}
