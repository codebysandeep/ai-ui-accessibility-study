import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Generated files live in ../runs, outside the viewer root.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, fs: { allow: ['..'] } },
})
