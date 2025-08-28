import { NextRequest, NextResponse } from 'next/server';
import * as FS from '@/lib/fs';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const p = url.searchParams.get('path');
  if (p) {
    const content = await FS.readFile(p).catch(()=> '');
    const isHtml = p.endsWith('.html');
    return new Response(content, {
      headers: { 'Content-Type': isHtml ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8' }
    });
  }
  return NextResponse.json({ tree: await FS.readTree('.') });
}

export async function POST(req: NextRequest) {
  const { path, content } = await req.json();
  await FS.writeFile(path, content);
  return NextResponse.json({ ok: true });
}
