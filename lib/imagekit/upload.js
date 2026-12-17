'use client';

export async function uploadToImageKit(file, { folder = '/gym-companion' } = {}) {
  if (!file) throw new Error('No file provided');

  // Get auth params from our server route
  const authRes = await fetch('/api/imagekit/auth');
  if (!authRes.ok) {
    const err = await authRes.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to get upload credentials');
  }
  const { token, expire, signature } = await authRes.json();

  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  if (!publicKey) throw new Error('NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY missing');

  const form = new FormData();
  form.append('file', file);
  form.append('fileName', `${Date.now()}-${file.name}`);
  form.append('publicKey', publicKey);
  form.append('token', token);
  form.append('expire', String(expire));
  form.append('signature', signature);
  form.append('folder', folder);
  form.append('useUniqueFileName', 'true');

  const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Upload failed (${res.status})`);
  }

  const data = await res.json();
  return { url: data.url, thumbnailUrl: data.thumbnailUrl, fileId: data.fileId };
}