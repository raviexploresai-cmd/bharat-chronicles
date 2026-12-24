import type { APIRoute } from 'astro';
import { moments } from '../../lib/atlas.ts';
import { momentSvg } from '../../lib/moment.ts';
export const getStaticPaths = () => moments.map((m) => ({ params: { year: String(m.year) } }));
export const GET: APIRoute = ({ params }) => new Response(momentSvg(Number(params.year)), { headers: { 'Content-Type': 'image/svg+xml' } });
