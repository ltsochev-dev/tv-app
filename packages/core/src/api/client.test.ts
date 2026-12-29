import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, NetworkError, tmdbGet } from './client';

afterEach(() => vi.unstubAllGlobals());

describe('tmdbGet', () => {
  it('reports an unreachable server as a NetworkError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(tmdbGet('/x', new AbortController().signal)).rejects.toBeInstanceOf(NetworkError);
  });

  it('does not treat a cancelled request as a connection problem', async () => {
    const aborted = new DOMException('Aborted', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(aborted));
    await expect(tmdbGet('/x', AbortSignal.abort())).rejects.toBe(aborted);
  });

  it('does not treat an HTTP error as a connection problem', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 401 })));
    await expect(tmdbGet('/x', new AbortController().signal)).rejects.toBeInstanceOf(ApiError);
  });
});
