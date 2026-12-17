import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { enquiryApiPlugin } from './vite-plugin-enquiry-api'
import { themeCss, themeSource } from './vite-plugin-theme'

/** Emerald, white and tangerine preview. Set to false for the original colours. */
const TANGERINE_THEME = true

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of [
    'RESEND_API_KEY',
    'EMAIL_API_KEY',
    'EMAIL_FROM',
    'EMAIL_TO',
    'DATABASE_URL',
    'ENQUIRY_RATE_LIMIT_MAX',
    'ENQUIRY_RATE_LIMIT_WINDOW_MS',
  ]) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }

  return {
    plugins: [...(TANGERINE_THEME ? [themeSource()] : []), react(), tailwindcss(), enquiryApiPlugin()],
    css: { postcss: { plugins: TANGERINE_THEME ? [themeCss] : [] } },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: '127.0.0.1',
      port: 5200,
      strictPort: true,
    },
    build: {
      sourcemap: false,
      target: 'es2022',
      cssCodeSplit: true,
      assetsInlineLimit: 4096,
      modulePreload: {
        resolveDependencies: (_filename, deps) =>
          deps.filter((d) => !d.includes('three')),
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('three') || id.includes('@react-three')) return 'three'
            if (id.includes('framer-motion')) return 'motion'
            if (id.includes('lenis')) return 'scroll'
            if (id.includes('lucide-react')) return 'icons'
          },
        },
      },
    },
  }
})
