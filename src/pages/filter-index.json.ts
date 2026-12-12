import type { APIRoute } from 'astro';
import { buildFilterIndex } from '../lib/filter-index';

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await buildFilterIndex()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
