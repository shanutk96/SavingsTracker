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
    assert.match(html, /<link[^>]*rel="manifest"[^>]*href="\/manifest\.json\?v=3"/);
    assert.match(html, /themeColorMeta\.setAttribute\('content', isDark \? '#1E293B' : '#FFFFFF'\)/);
});

const readPngDimensions = (filePath) => {
    const buf = fs.readFileSync(filePath);
    // PNG signature (8 bytes) + IHDR length/type (8 bytes) => width at 16..19, height at 20..23
    assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
    };
};

test('PWA manifest references valid 192x192 and 512x512 standard and maskable PNG icons', () => {
    const manifestPath = path.join(rootDir, 'public', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    const expected = [
        { src: '/icon-192.png', sizes: '192x192', purpose: 'any', dim: 192 },
        { src: '/icon-512.png', sizes: '512x512', purpose: 'any', dim: 512 },
        { src: '/icon-192-maskable.png', sizes: '192x192', purpose: 'maskable', dim: 192 },
        { src: '/icon-512-maskable.png', sizes: '512x512', purpose: 'maskable', dim: 512 },
    ];

    assert.equal(manifest.icons.length, expected.length);

    for (const item of expected) {
        const entry = manifest.icons.find(
            (i) => i.src === item.src && i.purpose === item.purpose
        );
        assert.ok(entry, `Missing manifest icon ${item.src} (${item.purpose})`);
        assert.equal(entry.sizes, item.sizes);
        assert.equal(entry.type, 'image/png');

        const filePath = path.join(rootDir, 'public', item.src.replace(/^\//, ''));
        const dims = readPngDimensions(filePath);
        assert.equal(dims.width, item.dim);
        assert.equal(dims.height, item.dim);
    }
});
