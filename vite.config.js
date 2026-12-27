import { defineConfig } from 'vite'

// The script that Nextcloud loads in Files. The viewer itself comes built from the cave-viewer package.
export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: { outDir: 'build/caveviewer/js', emptyOutDir: true, lib: { entry: 'src/files.js', formats: ['es'], fileName: () => 'files.mjs' } },
})
