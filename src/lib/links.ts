/** Telifsiz doğa/manzara görseli (Lorem Picsum, Unsplash lisanslı). Aynı tohum aynı görseli verir. */
export function imageUrlFor(seed: string, width = 900, height = 1200): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`;
}

export const youtubeWatchUrl = (videoId: string) =>
  `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;

export const youtubeSearchUrl = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const webSearchUrl = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query)}`;
