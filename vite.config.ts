import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig(({ command }) => ({
  // Static assets only: enable Cloudflare plugin on production build so
  // `pnpm dev` runs plain Vite with instant HMR.
  plugins: [tailwindcss(), command === 'build' && cloudflare()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'codemirror', test: /node_modules\/(@codemirror|@lezer)/ },
            { name: 'motion', test: /node_modules\/(motion|framer-motion)/ },
          ],
        },
      },
    },
  },
}));
