import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.svg', 'medicine-still-life.jpg', 'medtrack-192.png', 'medtrack-512.png'],
            manifest: {
                name: 'MedTrack — Personal medicine tracker',
                short_name: 'MedTrack',
                description: 'Your daily doses, prescriptions and follow-up visits.',
                theme_color: '#194d3d',
                background_color: '#f7f8f4',
                display: 'standalone',
                start_url: './',
                icons: [192, 512].map((size) => ({
                    src: 'medtrack-' + size + '.png',
                    sizes: size + 'x' + size,
                    type: 'image/png',
                    purpose: 'any maskable',
                })),
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,woff2,jpg,png,svg,webp}'],
                cleanupOutdatedCaches: true,
            },
        }),
    ],
});
