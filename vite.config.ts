import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    hmr: {
      overlay: true
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        }
      }
    }
  },
  clearScreen: false,
  optimizeDeps: {
    force: true
  },
  // 🆕 CONFIGURACIÓN CRÍTICA PARA PRODUCCIÓN
  base: './', // ✅ Rutas relativas para Netlify/GitHub Pages
  publicDir: 'public', // ✅ Asegurar que public/ se copie tal cual
})