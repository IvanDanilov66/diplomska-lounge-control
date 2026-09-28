import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const vendorChunks = [
  { name: 'firestore', test: /node_modules[\\/]@firebase[\\/]firestore[\\/]/ },
  { name: 'firebase', test: /node_modules[\\/](@firebase|firebase)[\\/]/ },
  {
    name: 'react',
    test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
  },
];

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: vendorChunks },
      },
    },
  },
});
