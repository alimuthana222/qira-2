import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Separate admin app, intended for an admin subdomain (e.g. admin.<domain>).
export default defineConfig({ plugins: [react()], base: '/' });
