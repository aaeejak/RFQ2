import { describe, it, expect } from 'vitest';
import { generateSearchUrls, getDistributorNames, getDistributorInfo } from './UrlGenerator';

describe('UrlGenerator', () => {
  it('should generate correct URLs for 4Star, Win-Source, and Vyrian', () => {
    const mpn = 'STM32F103C8T6';
    const urls = generateSearchUrls(mpn);

    expect(urls).toHaveLength(3);

    expect(urls[0].name).toBe('4Star');
    expect(urls[0].url).toBe('https://www.4starelectronics.com/part_search/search_results.asp?partid=STM32F103C8T6');

    expect(urls[1].name).toBe('Win-Source');
    expect(urls[1].url).toContain('win-source.net/search?');
    expect(urls[1].url).toContain('q=STM32F103C8T6');

    expect(urls[2].name).toBe('Vyrian');
    expect(urls[2].url).toBe('https://www.vyrian.com/s?pn=STM32F103C8T6');
  });

  it('should include brand color for each distributor', () => {
    const urls = generateSearchUrls('LM358');
    urls.forEach((site) => {
      expect(site.color).toBeDefined();
      expect(site.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  it('should trim and encode MPN with spaces', () => {
    const mpn = ' STM 32 F ';
    const urls = generateSearchUrls(mpn);

    // trim 후 "STM 32 F" → encode → "STM%2032%20F"
    expect(urls[0].url).toContain('STM%2032%20F');
    expect(urls[1].url).toContain('STM%2032%20F');
    expect(urls[2].url).toContain('STM%2032%20F');
  });

  it('should throw an error for empty MPN', () => {
    expect(() => generateSearchUrls('')).toThrow('MPN은 비어있을 수 없습니다.');
  });

  it('should throw an error for whitespace-only MPN', () => {
    expect(() => generateSearchUrls('   ')).toThrow('MPN은 비어있을 수 없습니다.');
  });

  // === enabledSites 필터 테스트 ===

  it('should filter by enabledSites when provided', () => {
    const urls = generateSearchUrls('LM358', ['4Star', 'Vyrian']);
    expect(urls).toHaveLength(2);
    expect(urls[0].name).toBe('4Star');
    expect(urls[1].name).toBe('Vyrian');
  });

  it('should return all sites when enabledSites is undefined', () => {
    const urls = generateSearchUrls('LM358');
    expect(urls).toHaveLength(3);
  });

  it('should return empty array when enabledSites is empty', () => {
    const urls = generateSearchUrls('LM358', []);
    expect(urls).toHaveLength(0);
  });

  // === getDistributorNames / getDistributorInfo 테스트 ===

  it('getDistributorNames should return all distributor names', () => {
    const names = getDistributorNames();
    expect(names).toEqual(['4Star', 'Win-Source', 'Vyrian']);
  });

  it('getDistributorInfo should return name and color for each distributor', () => {
    const info = getDistributorInfo();
    expect(info).toHaveLength(3);
    info.forEach((d) => {
      expect(d.name).toBeDefined();
      expect(d.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });
});
