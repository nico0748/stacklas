import type { APIRoute } from 'astro';
import { getCompareTools } from '../../../lib/compare-data';

// 選んだツールの分だけ取得できるように、1 ツール 1 ファイルにする
export const getStaticPaths = async () => (await getCompareTools()).map((tool) => ({ params: { id: tool.id }, props: { tool } }));
export const GET: APIRoute = ({ props }) => new Response(JSON.stringify(props.tool), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
