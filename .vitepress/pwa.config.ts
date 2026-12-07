import type { VitePWAOptions } from 'vite-plugin-pwa'

export const pwaConfig: Partial<VitePWAOptions> = {
  // 由 PwaUpdatePrompt 组件通过 useRegisterSW 接管注册与更新，避免自动刷新
  registerType: 'prompt',
  injectRegister: null,
  includeAssets: ['favicon.svg'],
  manifest: {
    name: 'vitepress-docs-demo',
    short_name: 'vitepress-docs-demo',
    description: 'Vitepress docs.',
    theme_color: '#3eaf7c',
    background_color: '#ffffff',
    display: 'standalone',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable'
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable'
      }
    ]
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
    navigateFallback: null
  }
}
