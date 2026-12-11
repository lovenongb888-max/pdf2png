import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({ plugins: [react(), VitePWA({ registerType: 'prompt', includeAssets: ['favicon.svg'], manifest: { name: 'PDF2PNG', short_name: 'PDF2PNG', description: 'Convert PDF to PNG, JPG and WEBP privately', theme_color: '#155eef', background_color: '#f7f9fc', display: 'standalone', start_url: '/', icons: [{ src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' }, { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' }] }, workbox: { navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,woff2}'] } })], build: { target: 'es2022' } });
