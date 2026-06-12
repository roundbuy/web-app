import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
    css: false,
    server: {
      deps: {
        inline: [/lucide-react/, '@csstools/css-calc', '@asamuzakjp/css-color', 'cssstyle']
      }
    }
  },
})
