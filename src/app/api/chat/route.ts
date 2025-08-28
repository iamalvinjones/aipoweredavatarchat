import { NextRequest, NextResponse } from 'next/server';
import { makePlan } from '@/lib/providers';
import { apply } from '@/lib/ai/apply';
import * as FS from '@/lib/fs';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();
  const context = {
    files: await FS.readTree('.'),
    readme: await FS.readFile('README.md').catch(()=>''),
  };
  const plan = await makePlan(prompt, context);
  const results = await apply(plan.actions||[]);
  return NextResponse.json({ ok:true, plan, results });
}
