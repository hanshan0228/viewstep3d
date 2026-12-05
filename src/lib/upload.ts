export interface UploadedInputResult {
  inputUrl?: string;
  inputR2Key?: string;
  unauthorized?: boolean;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image data'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Uploads a user image/snapshot to R2 via /api/upload/presign when configured,
 * falling back to a data URI in local demo mode. Never leaks local blob: URLs.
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

  // Local/mock mode fallback when R2 is unconfigured (cap payload size)
  if (blob.size <= 512 * 1024) {
    return { inputUrl: await blobToDataUrl(blob), inputR2Key: data.key };
  }
  return { inputR2Key: data.key };
}
