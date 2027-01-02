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
        target: 'http://localhost:3000',
        ws: true,
      },
      '/auth': 'http://localhost:3000',
      '/provider_profiles': 'http://localhost:3000',
      '/services': 'http://localhost:3000',
      '/working_hours': 'http://localhost:3000',
      '/time_off': 'http://localhost:3000',
      '/bookings': 'http://localhost:3000',
      '/payments': 'http://localhost:3000',
      '/notifications': 'http://localhost:3000',
      '/reviews': 'http://localhost:3000',
    },
  },
})
