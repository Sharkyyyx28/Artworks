import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // You already added this for the 0.0.0.0 fix
    // Add this line:
    allowedHosts: ['artworks-qbra.onrender.com'],
  },
})