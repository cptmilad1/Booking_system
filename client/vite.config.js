import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
    port: 5173,
    host : true,
    proxy: {
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true,
      },
      '/auth': 'http://localhost:4000',
      '/provider_profiles': 'http://localhost:4000',
      '/services': 'http://localhost:4000',
      '/working_hours': 'http://localhost:4000',
      '/time_off': 'http://localhost:4000',
      '/bookings': 'http://localhost:4000',
      '/payments': 'http://localhost:4000',
      '/notifications': 'http://localhost:4000',
      '/reviews': 'http://localhost:4000',
    },
  },
})
