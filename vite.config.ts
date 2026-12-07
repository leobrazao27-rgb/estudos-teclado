import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// "npm run build"          -> pasta dist/ (para publicar no GitHub Pages)
// "npm run build:arquivo"  -> dist-arquivo/index.html (um arquivo só, abre com dois cliques)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'arquivo' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'arquivo' ? 'dist-arquivo' : 'dist' },
}))
