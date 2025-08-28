import { promises as fsp } from 'fs';
import path from 'path';

const root = process.cwd();

function resolve(p: string) {
  const abs = path.join(root, p);
  if (!abs.startsWith(root)) throw new Error('Path escapes workspace');
  return abs;
}

export async function writeFile(p: string, content: string) {
  const abs = resolve(p);
  await fsp.mkdir(path.dirname(abs), { recursive: true });
  await fsp.writeFile(abs, content);
}

export async function readFile(p: string) {
  const abs = resolve(p);
  return await fsp.readFile(abs, 'utf8');
}

export async function del(p: string) {
  const abs = resolve(p);
  await fsp.rm(abs, { recursive: true, force: true });
}

export async function readTree(dir: string): Promise<string[]> {
  const abs = resolve(dir);
  const entries = await fsp.readdir(abs, { withFileTypes: true });
  const files: string[] = [];
  for (const e of entries) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...await readTree(rel));
    else files.push(rel);
  }
  return files;
}
