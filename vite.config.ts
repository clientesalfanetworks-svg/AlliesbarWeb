import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    allowedHosts: ['alliesbar.com', 'www.alliesbar.com', 'dev.alliesbar.com', 'improved-adventure-457xvjv6vpxf57vv-5173.app.github.dev']
  }
})
