import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react';
import Sitemap from 'vite-plugin-sitemap';
import { createHtmlPlugin } from 'vite-plugin-html';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({  
  plugins: [
    react(),
    Sitemap({
      baseUrl: 'https://surestack.tech',
      generateRobotsTxt: true,
    }),
    createHtmlPlugin({
      minify: true,
      inject: {
        data: {
          title: 'SureStack Technology',
          description: 'Risk Analysis for Crypto',
        },
      },
    }),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/risk-api': {
        target: 'https://api.surestack.tech',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/risk-api/, ''),
      },
      '/market-api': {
        target: 'https://api.coingecko.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/market-api/, '/api/v3'),
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        // manualChunks: {
        //   vendor: ['react', 'react-dom', 'react-router']
        // },
      },
    },
  },
})