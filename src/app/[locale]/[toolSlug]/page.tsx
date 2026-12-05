import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import {
  LOCALES,
  SITE_NAME,
  absoluteLocaleUrl,
  localePath,
  type Locale,
} from '@/config/site';
import { getDictionary } from '@/config/i18n';
import { TOOLS, getToolBySlug } from '@/config/tools';
import { localizeTool } from '@/config/tools-i18n';
import { LazyModelViewer } from '@/components/viewer/LazyModelViewer';
import { JsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  const params: { locale: string; toolSlug: string }[] = [];
  for (const locale of LOCALES) {
    for (const tool of TOOLS) {
      params.push({ locale, toolSlug: tool.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}): Promise<Metadata> {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) return {};
  const tool = localizeTool(rawTool, locale);

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = absoluteLocaleUrl(loc, `/${tool.slug}`);
  }
  languages['x-default'] = absoluteLocaleUrl('en', `/${tool.slug}`);

  return {
    title: tool.title,
    description: tool.description,
    alternates: {
      canonical: absoluteLocaleUrl(locale, `/${tool.slug}`),
      languages,
    },
    openGraph: {
      title: tool.title,
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

type ToolFamily = 'cad_brep' | 'print_mesh' | 'asset_3d' | 'ai_mesh';

function getToolFamily(slug: string): ToolFamily {
  if (slug === 'png-to-stl' || slug === 'image-to-stl' || slug === 'text-to-stl') {
    return 'ai_mesh';
  }
  if (
    slug.includes('glb') ||
    slug.includes('obj') ||
    slug.includes('fbx') ||
    slug.includes('ply')
  ) {
    return 'asset_3d';
  }
  if (
    slug.includes('stl') ||
    slug.includes('3mf') ||
    slug.includes('gcode')
  ) {
    return 'print_mesh';
  }
  return 'cad_brep';
}

const FAMILY_META: Record<
  ToolFamily,
  {
    workflowsTitle: string;
    workflowsDesc: string;
    tools: string[];
    troubleshooting: Array<{ title: string; body: string }>;
    tableHeaders: [string, string, string, string];
    tableRows: Array<[string, string, string, string]>;
  }
> = {
  cad_brep: {
    workflowsTitle: 'Compatible CAD & Engineering Suites',
    workflowsDesc: 'Native ISO 10303 STEP and IGES assemblies exported from major MCAD tools open locally:',
    tools: [
      'SolidWorks (AP214 / AP242)',
      'Autodesk Fusion 360',
      'Autodesk Inventor',
      'PTC Creo',
      'Siemens NX',
      'CATIA V5/V6',
      'Onshape',
      'FreeCAD',
      'Rhino 3D',
      'Mastercam',
    ],
    troubleshooting: [
      {
        title: 'Assembly shows only gray surfaces:',
        body: 'Re-export from your CAD suite using STEP AP214 or AP242 instead of AP203 so face colors and sub-assembly layers are preserved.',
      },
      {
        title: 'Large assembly loads slowly:',
        body: 'Files over 50 MB tessellate in an isolated Web Worker without freezing the UI; hide outer enclosures in the Part Tree once loaded.',
      },
    ],
    tableHeaders: ['Feature', 'STEP / STP (ISO 10303)', 'IGES (.igs / .iges)', 'STL (Mesh Export)'],
    tableRows: [
      ['Geometry Kernel', 'Exact B-Rep NURBS Solids', 'Legacy NURBS Surfaces', 'Triangle Facet Mesh'],
      ['Best Use Case', 'CNC Machining, Tooling, CAD Exchange', 'Surface Data & Legacy CAM', '3D Printing Slicers'],
      ['Assembly Tree & Units', 'Yes (AP214 / AP242 mm/inch)', 'Surface Layers Only', 'No Native Units or Hierarchy'],
    ],
  },
  print_mesh: {
    workflowsTitle: 'Compatible 3D Slicers & Mesh Workflows',
    workflowsDesc: 'Verify manifold scale, layer paths, and triangle budgets before sending parts to your printer:',
    tools: [
      'Bambu Studio',
      'PrusaSlicer',
      'UltiMaker Cura',
      'OrcaSlicer',
      'Chitubox (SLA/Resin)',
      'Lychee Slicer',
      'Meshmixer',
      'FreeCAD',
    ],
    troubleshooting: [
      {
        title: 'Model appears 1000x too small or too large in slicer:',
        body: 'Binary STL does not store unit metadata (mm vs. inches). Check the bounding box in mm here first, or scale by 2540% if exported in inches.',
      },
      {
        title: 'Non-manifold edges or flipped normals warning:',
        body: 'Toggle Wireframe mode to spot holes or self-intersecting shells, then export a clean binary STL or 3MF container.',
      },
    ],
    tableHeaders: ['Feature', 'STL (Binary / ASCII)', '3MF (3D Manufacturing)', 'G-Code (.gcode)'],
    tableRows: [
      ['Data Stored', 'Uncompressed Triangle Soup', 'Compressed XML + Mesh + Units', 'Printer Toolpath & Extrusion'],
      ['Unit & Color Support', 'None (Assumes mm in Slicers)', 'Native Units, Colors & Profiles', 'Machine-Specific Coordinates'],
      ['Recommended Role', 'Universal Mesh Exchange', 'Modern Multi-Color Slicing', 'Final Layer Inspection'],
    ],
  },
  asset_3d: {
    workflowsTitle: 'Compatible 3D Engines, DCC & Web Platforms',
    workflowsDesc: 'Inspect polygon counts, bounding dimensions, and mesh orientation across creative and AR pipelines:',
    tools: [
      'Blender (4.x)',
      'Unreal Engine 5',
      'Unity',
      'Three.js / WebGL',
      'Autodesk Maya',
      'Cinema 4D',
      'ZBrush',
      'Shopify 3D / AR Quick Look',
    ],
    troubleshooting: [
      {
        title: 'Model appears rotated 90 degrees or scaled up:',
        body: 'CAD tools typically use Z-up in millimeters while WebGL/GLB uses Y-up in meters. Check the bounding box dimensions before importing into Blender or Three.js.',
      },
      {
        title: 'Missing textures in OBJ or FBX:',
        body: 'External image maps referenced via .mtl or relative paths stay on disk; GLB packs PBR materials and textures into one portable binary file.',
      },
    ],
    tableHeaders: ['Feature', 'GLB (Binary glTF 2.0)', 'OBJ (Wavefront)', 'FBX (Autodesk)'],
    tableRows: [
      ['Material & Textures', 'Embedded PBR (Metallic/Roughness)', 'Separate .MTL + Texture Files', 'Embedded or Linked Materials'],
      ['Best Use Case', 'Web 3D, AR, Shopify, Three.js', 'Static Mesh Exchange & 3D Print', 'Game Animation & Rigging'],
      ['Browser Performance', 'Fastest GPU Binary Upload', 'Plain-Text Parsing Overhead', 'Requires JS/Wasm Parser'],
    ],
  },
  ai_mesh: {
    workflowsTitle: 'Compatible AI 3D & Print Finishing Tools',
    workflowsDesc: 'Take your AI-reconstructed or text-generated 3D meshes straight into inspection and slicing:',
    tools: [
      'ViewStep3D Image-to-3D AI',
      'ViewStep3D Parametric CAD AI',
      'Bambu Studio',
      'PrusaSlicer',
      'UltiMaker Cura',
      'Blender Sculpting',
      'PCBWay / Rapid Prototyping',
    ],
    troubleshooting: [
      {
        title: 'AI mesh needs scaling before 3D printing:',
        body: 'Neural 3D models are normalized to unit space. Always drop the output into our local STL Inspector to verify target width/height in millimeters.',
      },
      {
        title: 'Flat logos vs. organic figurines:',
        body: 'For crisp 2D badges or logos, try our local SVG to STL Extruder for razor-sharp edges; use Neural Image-to-3D for sculpted characters and organic objects.',
      },
    ],
    tableHeaders: ['Workflow', 'Image-to-3D AI', 'Parametric CAD AI', 'Local SVG / Lithophane'],
    tableRows: [
      ['Best Input', 'Photos, Sketches, Figurines', 'Millimeter Bracket Descriptions', 'Vector .SVG or Backlit Photos'],
      ['Precision', 'Visual / Artistic Mesh', 'Exact Slider Dimensions (mm)', 'Exact Vector or Depth Map'],
      ['Processing Mode', 'Cloud Neural GPU', 'LLM Spec + Local Three.js', '100% Free Browser Local'],
    ],
  },
};

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; toolSlug: string }>;
}) {
  const { locale, toolSlug } = (await params) as {
    locale: Locale;
    toolSlug: string;
  };
  const rawTool = getToolBySlug(toolSlug);
  if (!rawTool) notFound();
  const tool = localizeTool(rawTool, locale);

  const dict = getDictionary(locale);
  const family = getToolFamily(tool.slug);
  const meta = FAMILY_META[family];

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.h1,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web Browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: tool.description,
      url: absoluteLocaleUrl(locale, `/${tool.slug}`),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${tool.h1}`,
      step: tool.howToSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text: s,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: absoluteLocaleUrl(locale, '/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tool.h1,
          item: absoluteLocaleUrl(locale, `/${tool.slug}`),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={schemas} />

      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {dict.hero.privacyNote}
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {tool.h1}
        </h1>
        <p className="mt-3 text-base text-slate-600">{tool.subtitle}</p>
      </div>

      {(tool.slug === 'png-to-stl' || tool.slug === 'image-to-stl') && (
        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-900">
            Source Material &amp; Likeness Authorization Notice
          </p>
          <p className="mt-1">
            To convert a 2D PNG/JPG photo or sketch with AI, launch our{' '}
            <Link
              href={localePath(locale, '/ai/image-to-3d')}
              className="font-medium text-indigo-600 underline"
            >
              Image to 3D AI Generator
            </Link>
            . You may only upload images you own or have explicit consent from the copyright holder
            and depicted person(s) to use. Uploading unauthorized third-party portraits, NSFW,
            deepfakes, or NCII is strictly prohibited under our{' '}
            <Link
              href={localePath(locale, '/legal/acceptable-use-policy')}
              className="font-medium text-indigo-600 underline"
            >
              Acceptable Use Policy
            </Link>{' '}
            and{' '}
            <Link
              href={localePath(locale, '/legal/terms-of-service')}
              className="font-medium text-indigo-600 underline"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      )}

      <section className="mt-8">
        <LazyModelViewer
          locale={locale}
          dict={dict}
          acceptFormats={tool.acceptFormats}
          defaultExport={tool.defaultExport || 'stl'}
        />
      </section>

      {/* How To & Technical Highlights */}
      <section className="mt-16 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.howToTitle}
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600/20 text-xs font-bold text-indigo-600">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {dict.sections.techTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            {tool.technicalHighlights.map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workflow Compatibility & Troubleshooting (Format-Specific E-E-A-T) */}
      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Wrench className="h-5 w-5 text-indigo-600" />
            {meta.workflowsTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{meta.workflowsDesc}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {meta.tools.map((sw) => (
              <span
                key={sw}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700"
              >
                {sw}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Common Troubleshooting
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            {meta.troubleshooting.map((item) => (
              <li key={item.title}>
                <strong className="text-slate-900">{item.title}</strong> {item.body}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Structured Comparison Table (Format-Specific GEO / AI SEO) */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-slate-900">
          {dict.sections.compareTitle}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-white text-xs uppercase text-slate-600">
              <tr>
                {meta.tableHeaders.map((hdr) => (
                  <th key={hdr} className="px-4 py-3">
                    {hdr}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-slate-50 text-slate-700">
              {meta.tableRows.map((row) => (
                <tr key={row[0]}>
                  <td className="px-4 py-3 font-medium text-slate-900">{row[0]}</td>
                  <td className="px-4 py-3">{row[1]}</td>
                  <td className="px-4 py-3">{row[2]}</td>
                  <td className="px-4 py-3">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HelpCircle className="h-5 w-5 text-indigo-600" />
          {dict.sections.faqTitle}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {tool.faqs.map((faq, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Internal Links */}
      <section className="mt-14">
        <h2 className="text-lg font-bold text-slate-900">
          {dict.sections.relatedTitle}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {tool.relatedSlugs
            .map((s) => getToolBySlug(s))
            .filter(Boolean)
            .map((rel) => (
              <Link
                key={rel!.slug}
                href={localePath(locale, `/${rel!.slug}`)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 hover:text-slate-950"
              >
                {rel!.h1}
                <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
