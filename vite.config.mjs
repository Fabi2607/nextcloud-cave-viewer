import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
        lib: {
            entry: 'src/viewer.js',
            name: 'CaveViewerHandler',
            formats: ['iife'],
        },
        rollupOptions: {
            output: {
                entryFileNames: 'viewer.js',
                dir: 'js',
            },
        },
        cssCodeSplit: false,
        minify: true,
    },
})
