import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: './',
  server:{
    port : 3000,
    strictport: true,
    open:false,// will open in vs code manually
    host:true
  } 
});