import { upload } from '@vercel/blob/client';

export async function uploadImage(file: File): Promise<string> {
  if (import.meta.env.PROD) {
    const blob = await upload(file.name, file, {
      access: 'public',
      handleUploadUrl: '/api/upload',
    });
    return blob.url;
  }

  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch('/api/upload', { method: 'POST', body: formData });
  const result = await response.json() as { url?: string; error?: string };
  if (!response.ok || !result.url) {
    throw new Error(result.error || `Upload failed (${response.status})`);
  }
  return result.url;
}
