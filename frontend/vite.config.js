import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(),],
  server: {
    proxy: {
      // Intercepts any request starting with /api
      '/origin': {
        target: 'http://localhost:5000', // Path to your backend server
        changeOrigin: true,
        secure: false, // Set to true if using verified HTTPS
        rewrite: (path) => path.replace(/^\/origin/, ''), // Removes /api from target path
      },
    },
  },
})
