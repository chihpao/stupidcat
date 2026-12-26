import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// Keep legacy originals in the workspace. Emit only files used by this interface.
function publicAlbum() {
  return {
    name: 'tata-public-album',
    apply: 'build',
    generateBundle() {
      const assets = ['NavBarCat01.png', 'cat03.svg'];
      for (let n = 1; n <= 10; n++) {
        for (const width of [112, 680, 1440]) {
          assets.push('album/tata' + String(n).padStart(2, '0') + '-' + width + '.webp');
        }
      }
      for (const id of [1, 2, 3, 5, 6]) {
        assets.push('album/year' + id + '-360.webp', 'album/year' + id + '-1440.webp');
      }
      for (const fileName of assets) {
        const source = readFileSync(new URL('./public/' + fileName, import.meta.url));
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const { CHATBOT_PROXY_TARGET = 'http://127.0.0.1:10000' } = loadEnv(mode, process.cwd(), 'CHATBOT_');
  const backend = { target: CHATBOT_PROXY_TARGET, changeOrigin: true };

  return {
    plugins: [react(), publicAlbum()],
    build: {
      copyPublicDir: false,
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
    },
    server: {
      port: 8080,
      proxy: {
        '/api': backend,
        '/health': backend,
      },
    },
  };
});
