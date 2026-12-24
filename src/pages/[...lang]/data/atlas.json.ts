import type { APIRoute } from 'astro';
import { atlasData } from '../../../lib/atlas.ts';
import { library } from '../../../lib/library.ts';
import { perLocale } from '../../../lib/routes.ts';
import type { Locale } from '../../../lib/routes.ts';
export const getStaticPaths = perLocale;
export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(atlasData(library(props.locale as Locale), props.locale as Locale)));
