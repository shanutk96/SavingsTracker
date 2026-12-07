import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

test('PWA manifest uses dark default surface and background colours without old purple accent', () => {
    const manifestPath = path.join(rootDir, 'public', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.theme_color, '#1E293B');
    assert.equal(manifest.background_color, '#0F172A');
    assert.notEqual(manifest.theme_color.toUpperCase(), '#4F46E5');
});

test('index.html defines dark-default theme-color and color-scheme metadata before first paint', () => {
    const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

    assert.match(html, /<meta[^>]*name="theme-color"[^>]*content="#1E293B"/);
    assert.match(html, /<meta[^>]*name="color-scheme"[^>]*content="dark"/);
    assert.match(html, /<link[^>]*rel="manifest"[^>]*href="\/manifest\.json\?v=2"/);
    assert.match(html, /themeColorMeta\.setAttribute\('content', isDark \? '#1E293B' : '#FFFFFF'\)/);
});
