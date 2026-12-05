import { NextResponse } from 'next/server';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export const dynamic = 'force-static';

// Full GEO (Generative Engine Optimization) knowledge dump for AI search engines
export async function GET() {
  const lines = [
    `# ${SITE_NAME} — Complete Technical & Product Reference`,
    '',
    `URL: ${SITE_URL}`,
    '',
    '## Comparison: STEP vs STP vs STL vs GLB',
    '| Format | Geometry | Colors/Units | Best For |',
    '| --- | --- | --- | --- |',
    '| STEP / STP (ISO 10303) | Exact B-Rep NURBS | Yes (AP214/AP242) | CNC Machining, CAD Exchange |',
    '| STL | Triangle Mesh | No | 3D Printing Slicers |',
    '| GLB (glTF 2.0) | Triangle Mesh + PBR | Yes | Web 3D, AR, E-Commerce |',
    '',
    '## All Free Browser Tools',
    ...TOOLS.flatMap((t) => [
      `### ${t.h1} (${SITE_URL}/${t.slug})`,
      t.description,
      `Supported inputs: ${t.acceptFormats.join(', ')}`,
      '',
    ]),
    '## Frequently Asked Technical Questions',
    ...TOOLS[0].faqs.flatMap((f) => [`**Q: ${f.q}**`, `A: ${f.a}`, '']),
    '## Engineering Articles',
    ...BLOG_POSTS.map((p) => `- ${p.title} (${SITE_URL}/blog/${p.slug}): ${p.description}`),
    '',
    '## Legal & Content Safety',
    `- Terms of Service: ${SITE_URL}/legal/terms-of-service`,
    `- Acceptable Use Policy (AUP): ${SITE_URL}/legal/acceptable-use-policy`,
    `- Privacy Policy: ${SITE_URL}/legal/privacy-policy`,
    `- Refund Policy: ${SITE_URL}/legal/refund-policy`,
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
