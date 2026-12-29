import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const LEGACY_ENTRY = '<script id="vite-legacy-entry"';

/**
 * SystemJS adds `crossorigin` to every script outside `location.origin`. On webOS
 * that is `file://<app id>-webos` while scripts are `file:///media/...`, so all
 * chunks would count as cross-origin. SystemJS calls `createScript` on its
 * prototype, so overriding it on the `System` instance has no effect.
 */
const PATCH_SYSTEMJS = `<script>(function () {
      var proto = System.constructor.prototype;
      var createScript = proto.createScript;
      proto.createScript = function (url) {
        var script = createScript.call(this, url);
        script.removeAttribute('crossorigin');
        return script;
      };
    })()</script>
    `;

/** Packaged apps load from file://, where `crossorigin` makes scripts and styles fail. */
function stripCrossorigin(): Plugin {
  return {
    name: 'strip-crossorigin',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle }) => {
        const stripped = html.replace(/ crossorigin(="[^"]*")?/g, '');
        if (!bundle) return stripped; // The dev server uses neither file:// nor SystemJS.
        if (!stripped.includes(LEGACY_ENTRY)) {
          throw new Error('Legacy entry script not found, so SystemJS cannot be patched');
        }
        return stripped.replace(LEGACY_ENTRY, PATCH_SYSTEMJS + LEGACY_ENTRY);
      },
    },
  };
}

export default defineConfig({
  envDir: '../..',
  base: './',
  plugins: [
    react(),
    // Module scripts don't load from file:// either, so ship only the classic
    // (SystemJS) bundle. Chromium 68 = webOS 5, the 2020 models.
    legacy({ targets: ['chrome >= 68'], renderModernChunks: false }),
    stripCrossorigin(),
  ],
  server: { port: 5174, host: true },
});
