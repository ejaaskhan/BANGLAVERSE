// Vercel serverless entry point for the Express API in ../server.ts
// Without this file Vercel only serves the static Vite build and
// every /api/* request returns 404.
import { app } from '../server.ts';

export default app;
