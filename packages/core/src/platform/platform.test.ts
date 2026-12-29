import { describe, expect, it } from 'vitest';
import { desktopPlatform } from './desktop';
import { webosPlatform } from './webos';

describe('mapKey', () => {
  it('maps Back on every platform', () => {
    expect(desktopPlatform.mapKey({ key: 'Escape', keyCode: 27 })).toBe('back');
    expect(webosPlatform.mapKey({ key: 'GoBack', keyCode: 461 })).toBe('back');
  });

  it('leaves arrows and Enter to spatial navigation', () => {
    for (const keyCode of [13, 37, 38, 39, 40]) {
      expect(webosPlatform.mapKey({ key: '', keyCode })).toBeNull();
    }
    for (const key of ['Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      expect(desktopPlatform.mapKey({ key, keyCode: 0 })).toBeNull();
    }
  });
});
