import { maxSeconds, sampleRate, spectrum, tone } from "./model";

export function example(hz: number) {
  const samples = tone(hz);
  return {
    name: hz + " Hz",
    samples,
    rate: sampleRate,
    spectrum: spectrum(samples, sampleRate),
  };
}

export type Sound = ReturnType<typeof example>;

export async function record(signal: AbortSignal, onStart: () => void) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    throw new Error("Recording is unavailable. Try uploading a clip.");
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    .catch(() => { throw new Error("Microphone unavailable. Check permission or upload a clip."); });
  try {
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    return await new Promise<Blob>((resolve, reject) => {
      recorder.ondataavailable = event => chunks.push(event.data);
      recorder.onerror = () => reject(new Error("Recording failed. Try uploading a clip."));
      recorder.start();
      onStart();
      const timer = window.setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 2000);
      signal.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(signal.reason);
      }, { once: true });
      recorder.onstop = () => {
        clearTimeout(timer);
        resolve(new Blob(chunks, { type: recorder.mimeType }));
      };
    });
  } finally {
    stream.getTracks().forEach(track => track.stop());
  }
}

export async function decode(blob: Blob, name: string): Promise<Sound> {
  if (blob.size > 2 * 1024 * 1024) throw new Error("Choose a clip under 2 MB.");
  const context = new OfflineAudioContext(1, 1, sampleRate);
  const buffer = await context.decodeAudioData(await blob.arrayBuffer())
    .catch(() => { throw new Error("Couldn’t read this clip. Try a WAV or MP3 file."); });
  if (buffer.duration > maxSeconds) throw new Error("Choose a clip up to 5 seconds long.");
  const samples = buffer.getChannelData(0);
  return { name, samples, rate: buffer.sampleRate, spectrum: spectrum(samples, buffer.sampleRate) };
}

export function play(sound: Sound, signal: AbortSignal) {
  const context = new AudioContext();
  const source = context.createBufferSource();
  const buffer = context.createBuffer(1, sound.samples.length, sound.rate);
  buffer.getChannelData(0).set(sound.samples);
  source.buffer = buffer;
  source.connect(context.destination);
  return new Promise<void>((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    source.onended = () => resolve();
    source.start();
  }).finally(() => context.close());
}
