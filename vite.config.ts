import { defineConfig } from 'vite';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/storybook/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@scenes': path.resolve(__dirname, 'src/scenes'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@objects': path.resolve(__dirname, 'src/objects'),
      '@ui': path.resolve(__dirname, 'src/ui'),
      '@managers': path.resolve(__dirname, 'src/managers'),
      '@systems': path.resolve(__dirname, 'src/systems'),
      '@data': path.resolve(__dirname, 'src/data'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@types': path.resolve(__dirname, 'src/types'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: 'hidden',
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'assets/**/*'],
      manifest: {
        name: 'Interactive Storybook',
        short_name: 'Storybook',
        description: 'Interactive bedtime stories for young children!',
        theme_color: '#e1f5fe',
        background_color: '#e1f5fe',
        display: 'standalone',
        orientation: 'landscape',
        start_url: '/storybook/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,mp3,ogg,wav}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'external-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24,
              },
            },
          },
        ],
      },
    }),
  ],
});
