import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/images/service-1.jpg': { target: 'https://images.unsplash.com', rewrite: () => '/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80', changeOrigin: true },
      '/images/service-2.jpg': { target: 'https://images.unsplash.com', rewrite: () => '/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', changeOrigin: true },
      '/images/service-3.jpg': { target: 'https://images.unsplash.com', rewrite: () => '/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80', changeOrigin: true },
      '/images/service-4.jpg': { target: 'https://images.unsplash.com', rewrite: () => '/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80', changeOrigin: true },
    },
  },
})
