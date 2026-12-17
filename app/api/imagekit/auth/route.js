import { NextResponse } from 'next/server';
import ImageKit from 'imagekit';

export async function GET() {
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  if (!publicKey || !privateKey || !urlEndpoint) {
    return NextResponse.json(
      { error: 'ImageKit env vars not configured' },
      { status: 500 }
    );
  }

  const imagekit = new ImageKit({ publicKey, privateKey, urlEndpoint });

  try {
    const authParams = imagekit.getAuthenticationParameters();
    return NextResponse.json(authParams);
  } catch (err) {
    console.error('ImageKit auth error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to generate ImageKit auth' },
      { status: 500 }
    );
  }
}