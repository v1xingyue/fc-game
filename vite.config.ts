import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import catalog from './scripts/catalog.mjs'

export default defineConfig({
  plugins:[react()],
  base:'./',
  define:{__RALLY_MUSIC__:JSON.stringify(catalog)},
  server:{watch:{usePolling:true,interval:400}}
})
