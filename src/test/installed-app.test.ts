import { describe, expect, it } from 'vitest';
import { isInstalledApp } from '@/lib/installed-app';
import manifest from '../../public/manifest.webmanifest?raw';
describe('Installed app entry', () => {
  it('keeps normal browser visits on the showcase', () => expect(isInstalledApp(false)).toBe(false));
  it('opens the map for standalone desktop and Android launches', () => expect(isInstalledApp(true)).toBe(true));
  it('opens the map for iOS home-screen launches', () => expect(isInstalledApp(false, true)).toBe(true));
  it('starts newly installed apps directly on the navigation page', () => expect(JSON.parse(manifest).start_url).toBe('/navigation'));
});
