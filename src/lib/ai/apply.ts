import * as FS from '@/lib/fs';
import { publish } from '@/lib/sse';
import { allowedDomains } from '@/lib/env';

export type Action = {
  type: 'WRITE_FILE'|'APPEND_FILE'|'DELETE'|'MKDIR'|'CALL_HTTP'|'RUN_BUILD'|'DEPLOY'|'TAG_BIN';
  path?: string;
  content?: string;
  bin?: string;
  url?: string;
  method?: 'GET'|'POST'|'PUT'|'PATCH'|'DELETE';
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
};

async function callHttp(a: Action){
  if(!a.url) return { ok:false, error:'No URL' };
  const u = new URL(a.url);
  if(!allowedDomains.has(u.host)) return { ok:false, error:`Domain not allowed: ${u.host}` };
  const res = await fetch(a.url, {
    method: a.method||'GET',
    headers: a.headers as any,
    body: a.body ? JSON.stringify(a.body) : undefined
  });
  const text = await res.text();
  await FS.writeFile('.http/last.json', text);
  return { ok: res.ok, status: res.status };
}

export async function apply(actions: Action[]) {
  const results: unknown[] = [];
  for (const a of actions) {
    try {
      switch (a.type) {
        case 'WRITE_FILE':
          if (!a.path) throw new Error('path required');
          await FS.writeFile(a.path, a.content||'');
          results.push({ok:true, op:'write', path:a.path});
          break;
        case 'APPEND_FILE':
          if (!a.path) throw new Error('path required');
          try { const cur = await FS.readFile(a.path); await FS.writeFile(a.path, cur + (a.content||'')); }
          catch { await FS.writeFile(a.path, a.content||''); }
          results.push({ok:true, op:'append', path:a.path});
          break;
        case 'DELETE':
          if (!a.path) throw new Error('path required');
          await FS.del(a.path);
          results.push({ok:true, op:'delete', path:a.path});
          break;
        case 'MKDIR':
          if (!a.path) throw new Error('path required');
          await FS.writeFile(a.path.replace(/\/$/, '') + '/.keep', '');
          results.push({ok:true, op:'mkdir', path:a.path});
          break;
        case 'CALL_HTTP':
          results.push(await callHttp(a));
          break;
        case 'RUN_BUILD':
          results.push({ok:true, op:'build', note:'stub'});
          break;
        case 'DEPLOY':
          results.push({ok:true, op:'deploy', note:'stub'});
          break;
        case 'TAG_BIN':
          if (!a.path || !a.bin) throw new Error('path and bin required');
          const bins = JSON.parse(await FS.readFile('.bins.json').catch(()=> '"{}"'));
          bins[a.bin] = Array.from(new Set([...(bins[a.bin]||[]), a.path]));
          await FS.writeFile('.bins.json', JSON.stringify(bins, null, 2));
          results.push({ok:true, op:'bin', bin:a.bin, path:a.path});
          break;
      }
    } catch (e:any) {
      results.push({ ok:false, error: e.message, action:a });
    }
  }
  await publish('changed', { paths: actions.map(a=>a.path).filter(Boolean) });
  return results;
}
