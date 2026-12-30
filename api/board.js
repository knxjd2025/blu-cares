import PAGE from '../page.js';
import { SURVEY } from '../survey.js';
import { put, list, get } from '@vercel/blob';
export default async function handler(req, res) {
  const { k, a, id } = req.query;
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-robots-tag', 'noindex');
  if (k !== 'discussion' && (!process.env.BOARD_KEY || k !== process.env.BOARD_KEY)) return res.status(404).send('Not found');
  if (!a && req.method === 'GET') { res.setHeader('content-type', 'text/html;charset=utf-8'); return res.status(200).send(PAGE
    .replace('<a href="#plan">', () => '<a href="#survey">Survey</a><a href="#plan">')
    .replace('<main class="wrap">', () => '<main class="wrap">' + SURVEY)); }
  if (a && !id && req.method === 'GET') {
    const out = {}, l = await list({ prefix: 'items/', limit: 500 });
    await Promise.all(l.blobs.map(async b => {
      const f = await get(b.pathname, { access: 'private', useCache: false });
      if (f && f.stream) out[b.pathname.slice(6)] = JSON.parse(await new Response(f.stream).text());
    }));
    return res.status(200).json(out);
  }
  if (a && /^[A-Za-z0-9_-]{1,40}$/.test(id || '') && req.method === 'PUT') {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).send('Bad'); } }
    const t = JSON.stringify(body || {});
    if (t.length > 8000) return res.status(413).send('Too big');
    await put('items/' + id, t, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
    return res.status(200).send('ok');
  }
  return res.status(404).send('Not found');
}
