# ViewStep3D — Free Online STEP / STP 3D Viewer & CAD Converter

[![Live Website](https://img.shields.io/badge/Live%20App-viewstep3d.com-4f46e5?style=for-the-badge)](https://viewstep3d.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](#license)

**ViewStep3D** is a fast, privacy-first browser-based **STEP / STP / STL / OBJ / GLB / 3MF / IGES 3D CAD viewer and converter** powered by **Open CASCADE WebAssembly** (`occt-import-js`) and **Three.js**.

👉 **Try it live:** **[https://viewstep3d.com](https://viewstep3d.com)**

---

## Why ViewStep3D?

- **100% Client-Side & NDA-Safe:** Your `.step`, `.stp`, `.stl`, `.obj`, `.glb`, `.3mf`, and `.iges` files are parsed and tessellated locally inside your browser Web Worker—never uploaded to a remote server.
- **No CAD Software Required:** Open ISO 10303 STEP (`AP203`, `AP214`, `AP242`) assemblies on Windows, macOS (Apple Silicon), Linux, or Chromebook without SolidWorks, AutoCAD, or Fusion 360.
- **Millimeter-Accurate Inspection:** Inspect part hierarchies, bounding-box dimensions in `mm`, triangle counts, wireframe overlays, and interactive cross-section planes.
- **Instant Format Conversion:** Convert `STEP → STL`, `STEP → OBJ`, `STEP → GLB`, `OBJ → GLB`, `3MF → STL`, `IGES → STL`, and `SVG → STL` directly in the browser.
- **3D Printing & AI 3D Tools:** Built-in **3D Print Cost Calculator**, **Lithophane Maker**, **Parametric CAD AI**, and **Image-to-3D Studio**.

---

## Popular Online CAD Tools

| Tool | Description | Live Link |
| :--- | :--- | :--- |
| **STEP File Viewer** | Open `.step` & `.stp` assemblies free in browser | [viewstep3d.com/step-viewer](https://viewstep3d.com/step-viewer) |
| **Measure STEP File** | Check bounding box dimensions & sections in mm | [viewstep3d.com/measure-step-file](https://viewstep3d.com/measure-step-file) |
| **View STEP Without CAD** | Open STEP files without SolidWorks or Fusion 360 | [viewstep3d.com/view-step-without-cad](https://viewstep3d.com/view-step-without-cad) |
| **STEP to STL Converter** | Convert `.step`/`.stp` to binary `.stl` for 3D printing | [viewstep3d.com/step-to-stl](https://viewstep3d.com/step-to-stl) |
| **STEP to GLB / OBJ** | Export CAD models for web, Three.js, and AR/VR | [viewstep3d.com/step-to-glb](https://viewstep3d.com/step-to-glb) |
| **STL Viewer & Repair** | Inspect & verify `.stl` meshes for slicing | [viewstep3d.com/stl-repair](https://viewstep3d.com/stl-repair) |
| **OBJ to GLB Converter** | Convert Wavefront `.obj` to binary `.glb` | [viewstep3d.com/obj-to-glb](https://viewstep3d.com/obj-to-glb) |
| **SVG to STL Maker** | Extrude 2D vector logos into 3D-printable STL | [viewstep3d.com/svg-to-stl](https://viewstep3d.com/svg-to-stl) |
| **3D Print Calculator** | Estimate filament weight, print time & cost | [viewstep3d.com/3d-print-calculator](https://viewstep3d.com/3d-print-calculator) |
| **Parametric CAD AI** | Generate millimeter-accurate 3D parts from text | [viewstep3d.com/ai/cad-ai](https://viewstep3d.com/ai/cad-ai) |

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **3D & CAD Kernel:** Three.js, Open CASCADE WebAssembly (`occt-import-js`)
- **Edge Runtime & Storage:** Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1
- **Auth & Payments:** Google OAuth 2.0, Waffo.ai (`@waffo/pancake-ts`), PayPal, LemonSqueezy
- **Multilingual SEO:** `en`, `de`, `ja`, `zh`, `es`, `fr` with `hreflang`, canonical URLs, `sitemap.xml`, `llms.txt`, and JSON-LD (`WebApplication`, `HowTo`, `FAQPage`)

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Cloudflare Workers

```bash
npx opennextjs-cloudflare build
npx wrangler deploy
```

---

## Roadmap & Feedback

Have a STEP/CAD file that needs better support or want a new browser-based converter?

- Browse or open [GitHub Issues](https://github.com/hanshan0228/viewstep3d/issues)
- Review our [Contributing Guide](CONTRIBUTING.md)

## License

This project is licensed under the [MIT License](LICENSE).

## Contact

- Website: [https://viewstep3d.com](https://viewstep3d.com)
- Support: `support@viewstep3d.com`
