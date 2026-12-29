/** Request the smallest size that looks right: TVs run out of image memory quickly. */
export function imageUrl(path: string | null, size: 'w300' | 'w342' | 'w1280'): string | null {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
