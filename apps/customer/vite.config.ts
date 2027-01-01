import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Customer dashboard frontend design only — mock data, backend not connected.
export default defineConfig({ plugins: [react()], base: '/' });
