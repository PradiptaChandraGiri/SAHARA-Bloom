import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({define:{
  CLOUD_URL: JSON.stringify(process.env.AMPLIFY_BACKEND_URL || ''),
  CLOUD_KEY: JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || '')
}, plugins:[react(),tailwindcss()]})
