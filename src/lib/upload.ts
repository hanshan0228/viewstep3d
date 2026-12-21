export interface UploadedInputResult {
  inputUrl?: string;
  inputR2Key?: string;
  unauthorized?: boolean;
}

const MAX_INLINE_BYTES = 512 * 1024;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image data'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Unsupported or corrupted image file'));
    };
    img.src = url;
  });
}

async function compressImageToDataUrl(blob: Blob): Promise<string> {
  if (blob.size <= MAX_INLINE_BYTES) {
    return blobToDataUrl(blob);
  }
  const img = await loadImageElement(blob);
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 512) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser canvas unavailable for image compression');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  for (const quality of [0.85, 0.72, 0.6, 0.45]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    // Base64 length * 0.75 approximates binary byte size
    if (dataUrl.length * 0.75 <= MAX_INLINE_BYTES) {
      return dataUrl;
    }
  }
  return canvas.toDataURL('image/jpeg', 0.4);
}

/**
 * Uploads a user image/snapshot to R2 via /api/upload/presign when configured,
 * falling back to an automatically resized data URI when R2 is unconfigured.
 * Never silently drops the image or leaks local blob: URLs.
 */
export async function uploadReferenceAsset(
  blob: Blob,
  filename: string
): Promise<UploadedInputResult> {
  const presignRes = await fetch('/api/upload/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename,
      contentType: blob.type || 'image/png',
    }),
  });

  if (presignRes.status === 401) {
    return { unauthorized: true };
  }

  if (!presignRes.ok) {
    const err = (await presignRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to prepare image upload');
  }

  const data = (await presignRes.json()) as {
    mode?: string;
    key?: string;
    uploadUrl?: string | null;
    accessUrl?: string | null;
  };

  if (data.mode === 'r2' && data.uploadUrl) {
    const putRes = await fetch(data.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': blob.type || 'image/png' },
      body: blob,
    });
    if (!putRes.ok) {
      throw new Error(`Image upload failed (${putRes.status})`);
    }
    return {
      inputUrl: data.accessUrl || undefined,
      inputR2Key: data.key,
    };
  }

  // Fallback when R2 is unconfigured: compress large images so fal.ai / OpenAI always receive a valid data URI
  const dataUrl = await compressImageToDataUrl(blob);
  return { inputUrl: dataUrl, inputR2Key: data.key };
}
