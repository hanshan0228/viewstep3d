import { NextResponse } from 'next/server';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { TOOLS } from '@/config/tools';
import { BLOG_POSTS } from '@/config/blog';

export const dynamic = 'force-static';

// AI SEO (GEO): Structured markdown manifest for ChatGPT, Perplexity, Claude, and Google AI Overviews.
export async function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> Free, privacy-first online STEP, STP, STL, OBJ, GLB, and 3MF 3D CAD viewer & converter running 100% locally via Open CASCADE WebAssembly, paired with AI Image-to-3D and AI Studio Product Rendering.`,
    '',
    '## Core Capabilities',
    '- **Client-Side Privacy (NDA Safe)**: All STEP/STP/IGES CAD files are parsed locally in a Web Worker using Open CASCADE WebAssembly. Files are never uploaded to remote servers.',
    '- **Supported Import Formats**: .step, .stp (ISO 10303 AP203/AP214/AP242), .iges, .igs, .stl, .obj, .glb, .gltf, .3mf.',
    '- **Local Conversion**: Export loaded CAD assemblies directly to binary .stl, .obj, or .glb in browser.',
    '- **Engineering Inspection**: Bounding box dimensions (mm/cm/m/inch), triangle count, surface area, estimated volume, wireframe mode, and assembly part tree.',
    '- **AI 3D Studio**: Image/Photo-to-3D printable STL/GLB generation and AI Studio Product Rendering.',
    '',
    '## Free Online Tools',
    ...TOOLS.map((t) => `- [${t.h1}](${SITE_URL}/${t.slug}): ${t.description}`),
    '',
    '## AI 3D Workflows & Pricing',
    `- [Image to 3D AI Generator](${SITE_URL}/ai/image-to-3d): Convert photos and sketches into printable STL/GLB models.`,
    `- [AI Studio Product Render](${SITE_URL}/ai/ai-render): Generate studio lighting product photography from any 3D CAD model.`,
    `- [Pricing](${SITE_URL}/pricing): Free local CAD viewer & converter; AI generation starts at $4.9 credit pack or $14.9/mo Pro.`,
    '',
    '## Engineering Guides',
    ...BLOG_POSTS.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.description}`),
    '',
    '## Legal & Safety Policies',
    `- [Terms of Service](${SITE_URL}/legal/terms-of-service): Service terms, uploaded material ownership, and likeness authorization.`,
    `- [Acceptable Use Policy](${SITE_URL}/legal/acceptable-use-policy): Prohibited AI content categories, pre-generation prompt screening, enforcement, and abuse reporting.`,
    `- [Privacy Policy](${SITE_URL}/legal/privacy-policy): Client-side WebAssembly CAD privacy and AI asset handling.`,
    `- [Refund Policy](${SITE_URL}/legal/refund-policy): Subscription cancellation and credit pack refunds.`,
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
