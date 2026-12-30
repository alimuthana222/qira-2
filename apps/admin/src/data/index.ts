import { mockAdapter } from './mock';
import type { AdminDataAdapter } from './adapter';
// Swap this export for the real API adapter when the backend is ready.
export const data: AdminDataAdapter = mockAdapter;
