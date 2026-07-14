import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Plugin: remove o atributo crossorigin de todos os tags no index.html gerado
// Necessário para compatibilidade com proxies reversos (Novita, Genspark preview)
function removeCrossorigin(): Plugin {
  return {
    name: 'remove-crossorigin',
    transformIndexHtml(html: string) {
      return html
        .replace(/\s+crossorigin(?:="[^"]*")?/g, '')
    },
  }
}

export default defineConfig({
  // Caminhos relativos permitem publicar em qualquer repositório do GitHub Pages.
  base: '/STG-Portal/',
  plugins: [
    react(),
    tailwindcss(),
    removeCrossorigin(),
  ],
  build: {
    outDir: 'dist',
    // Desativa crossorigin e modulePreload para compatibilidade com proxies
    // O atributo crossorigin pode causar bloqueio CORS em proxies reversos
    modulePreload: false,
    // Code splitting: separa vendor (React, Router, Query) do código da app
    // Permite cache independente e carregamento paralelo
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-router-dom') || id.includes('node_modules/react-router/') || id.includes('node_modules/@remix-run')) {
            return 'vendor-router'
          }
          if (id.includes('node_modules/@tanstack/react-query')) {
            return 'vendor-query'
          }
          if (id.includes('node_modules/zustand')) {
            return 'vendor-zustand'
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: 'all',
  },
})
