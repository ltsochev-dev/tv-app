import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Packaged apps load from file://, where `crossorigin` makes scripts and styles fail. */
function stripCrossorigin(): Plugin {
  return {
    name: 'strip-crossorigin',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/ crossorigin(="[^"]*")?/g, ''),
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
