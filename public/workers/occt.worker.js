/* eslint-disable no-undef */
// Web Worker for parsing STEP, STP, IGES, IGS, and BREP files off the main thread
// using Open CASCADE compiled to WebAssembly (/wasm/occt-import-js.js).

let occtPromise = null;

function getOcct() {
  if (!occtPromise) {
    importScripts('/wasm/occt-import-js.js');
    occtPromise = occtimportjs({
      locateFile: (name) => `/wasm/${name}`,
    });
  }
  return occtPromise;
}

self.onmessage = async (event) => {
  const { id, buffer, extension } = event.data;
  try {
    const occt = await getOcct();
    const fileBytes = new Uint8Array(buffer);

    let result;
    if (extension === 'igs' || extension === 'iges') {
      result = occt.ReadIgesFile(fileBytes, null);
    } else if (extension === 'brep') {
      result = occt.ReadBrepFile(fileBytes, null);
    } else {
      result = occt.ReadStepFile(fileBytes, null);
    }

    if (!result || !result.success || !result.meshes || result.meshes.length === 0) {
      self.postMessage({
        id,
        success: false,
        error: 'Could not extract 3D geometry from this CAD file.',
      });
      return;
    }

    const transferables = [];
    const meshes = result.meshes.map((mesh, idx) => {
      const pos = new Float32Array(mesh.attributes.position.array);
      const norm = mesh.attributes.normal
        ? new Float32Array(mesh.attributes.normal.array)
        : null;
      const index = mesh.index ? new Uint32Array(mesh.index.array) : null;

      transferables.push(pos.buffer);
      if (norm) transferables.push(norm.buffer);
      if (index) transferables.push(index.buffer);

      return {
        name: mesh.name || `Part_${idx + 1}`,
        color: mesh.color || null,
        position: pos,
        normal: norm,
        index,
      };
    });

    self.postMessage({ id, success: true, meshes }, transferables);
  } catch (err) {
    self.postMessage({
      id,
      success: false,
      error: err instanceof Error ? err.message : 'WebAssembly CAD parser failed.',
    });
  }
};
