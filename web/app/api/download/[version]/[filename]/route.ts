import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

const REPO = 'JeffreyOmoakah/hookrelay-v2';
const TOKEN = process.env.GITHUB_RELEASE_TOKEN;

export async function GET(
  req: NextRequest,
  { params }: { params: { version: string; filename: string } }
) {
  const { version, filename } = params;

  if (!TOKEN) {
    return NextResponse.json({ error: 'server misconfigured' }, { status: 500 });
  }

  const releaseRes = await fetch(
    `https://api.github.com/repos/${REPO}/releases/tags/${version}`,
    { headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json' } }
  );
  if (!releaseRes.ok) {
    return NextResponse.json({ error: `release ${version} not found` }, { status: 404 });
  }

  const release = await releaseRes.json();
  const asset = release.assets?.find((a: { name: string }) => a.name === filename);
  if (!asset) {
    return NextResponse.json({ error: `asset ${filename} not found in ${version}` }, { status: 404 });
  }

  const assetRes = await fetch(asset.url, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/octet-stream' },
  });
  if (!assetRes.ok || !assetRes.body) {
    return NextResponse.json({ error: 'failed to fetch asset' }, { status: 502 });
  }

  return new NextResponse(assetRes.body, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${filename}"`,
      ...(asset.size ? { 'Content-Length': String(asset.size) } : {}),
    },
  });
}
