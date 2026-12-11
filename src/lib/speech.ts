import * as Speech from 'expo-speech';
import type { ContentItem } from '../types';

/** Sesli okunabilecek metin (videolar ve keşif kartları hariç). */
export function speechTextFor(item: ContentItem): string | null {
  switch (item.type) {
    case 'quote':
      return item.author ? `${item.text}. ${item.author}.` : item.text;
    case 'text':
      return `${item.title}. ${item.body}`;
    case 'image':
      return item.text;
    default:
      return null;
  }
}

/** Okumayı zorlaştıran işaretleri temizler (emoji, tırnak, madde işareti). */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[“”"«»]/g, '')
    .replace(/^\s*[•\-–]\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export type SpeakOptions = { rate?: number; onDone?: () => void };

/** Türkçe sesle okur. Önceki okumayı durdurur. */
export function speak(text: string, opts: SpeakOptions = {}): void {
  Speech.stop();
  Speech.speak(cleanForSpeech(text), {
    language: 'tr-TR',
    rate: opts.rate ?? 0.9,
    pitch: 1,
    onDone: opts.onDone,
    onError: opts.onDone,
  });
}

export function stopSpeaking(): void {
  Speech.stop();
}

/** Bir dizi cümleyi aralarında bekleyerek okur. Durdurmak için dönen fonksiyonu çağır. */
export function speakSequence(
  steps: { text: string; pause: number }[],
  handlers: { onStep?: (index: number) => void; onEnd?: () => void; rate?: number },
): () => void {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const run = (i: number) => {
    if (cancelled) return;
    if (i >= steps.length) {
      handlers.onEnd?.();
      return;
    }
    handlers.onStep?.(i);
    speak(steps[i].text, {
      rate: handlers.rate,
      onDone: () => {
        if (cancelled) return;
        timer = setTimeout(() => run(i + 1), steps[i].pause * 1000);
      },
    });
  };
  run(0);
  return () => {
    cancelled = true;
    if (timer) clearTimeout(timer);
    Speech.stop();
  };
}
