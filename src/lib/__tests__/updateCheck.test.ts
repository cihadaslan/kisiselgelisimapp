import { describe, expect, it } from '@jest/globals';
import { compareVersions, formatMB, parseRelease, turkishNotes } from '../updateCheck';

const release = {
  tag_name: 'v0.8.0',
  body: '### 🇹🇷 Türkçe\n\n**Eklenenler**\n- **Sabah rutini**\n- Seri\n\n### 🇬🇧 English\n\n- Morning routine\n\n---\nKurulum',
  assets: [{ name: 'Ilham-v0.8.0.apk', browser_download_url: 'https://example.com/a.apk', size: 14_000_000 }],
};

describe('güncelleme denetimi', () => {
  it('sürümleri karşılaştırır', () => {
    expect(compareVersions('v0.10.0', '0.9.9')).toBe(1);
    expect(compareVersions('0.8.0', 'v0.8.0')).toBe(0);
    expect(compareVersions('0.7.1', '0.8.0')).toBe(-1);
  });

  it('yalnızca daha yeni sürümü ve APK’yı kabul eder', () => {
    const info = parseRelease(release, '0.7.1');
    expect(info?.version).toBe('0.8.0');
    expect(info?.apkUrl).toBe('https://example.com/a.apk');
    expect(parseRelease(release, '0.8.0')).toBeNull();
    expect(parseRelease({ ...release, assets: [] }, '0.7.1')).toBeNull();
    expect(parseRelease({ ...release, prerelease: true }, '0.7.1')).toBeNull();
    expect(parseRelease(null, '0.7.1')).toBeNull();
  });

  it('Türkçe notları ayıklar', () => {
    expect(turkishNotes(release.body)).toBe('Eklenenler\n• Sabah rutini\n• Seri');
  });

  it('boyutu MB yazar', () => {
    expect(formatMB(14_000_000)).toBe('13,4 MB');
  });
});
