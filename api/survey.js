import { put, list, get } from '@vercel/blob';
import { DEFAULT_FORM, SURVEY, shell, esc } from '../survey.js';

async function answers() {
  const out = [];
  let cursor;
  do {
    const l = await list({ prefix: 'survey/', limit: 500, cursor });
    await Promise.all(l.blobs.map(async b => {
      const f = await get(b.pathname, { access: 'private', useCache: false });
      if (f && f.stream) out.push(JSON.parse(await new Response(f.stream).text()));
    }));
    cursor = l.hasMore ? l.cursor : undefined;
  } while (cursor);
  return out.filter(r => r.name !== '__test__').sort((a, b) => a.at.localeCompare(b.at));
}

async function loadForm() {
  const f = await get('surveyform/current.json', { access: 'private', useCache: false });
  return f && f.stream ? JSON.parse(await new Response(f.stream).text()) : DEFAULT_FORM;
}

function clean(b, rev) {
  const text = (v, n) => String(v || '').trim().slice(0, n);
  if (!b || !Array.isArray(b.questions) || b.questions.length > 40) return null;
  const seen = new Set();
  const questions = [];
  for (const q of b.questions) {
    const id = text(q && q.id, 30);
    if (!/^[qn][a-z0-9]+$/.test(id) || seen.has(id)) return null;
    seen.add(id);
    const opts = [...new Set((Array.isArray(q.opts) ? q.opts : []).map(o => text(o, 100)).filter(Boolean))].slice(0, 20);
    const words = text(q.q, 200);
    if (!words && q.removed) continue;
    if (!words || opts.length < 2) return null;
    questions.push({ id, q: words, max: Math.min(opts.length, Math.max(1, Math.floor(+q.max) || 1)), opts, removed: !!q.removed });
  }
  return { rev: rev + 1, intro: text(b.intro, 300), questions };
}

export default async function handler(req, res) {
  const { view, key } = req.query;
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-robots-tag', 'noindex');
  const html = (t, b) => { res.setHeader('content-type', 'text/html;charset=utf-8'); return res.status(200).send(shell(t, b)); };

  if (view === 'page' && req.method === 'GET') return html('Blu Cares Survey', SURVEY);

  if (view === 'results' && req.method === 'GET') {
    if (!process.env.BOARD_KEY || key !== process.env.BOARD_KEY) return res.status(404).send('Not found');
    const all = await answers(), { questions } = await loadForm();
    return html('Blu Cares Survey Answers', `<h1>Survey answers (${all.length})</h1><p class="sub">Reload to see new ones. This page shows names, so keep this link to yourself.</p>` +
      all.map(r => `<h2>${esc(r.name)}${r.chapter ? ', ' + esc(r.chapter) : ''}</h2><ul>${questions.map(({ id, q, removed }) => `<li>${esc(q)}${removed ? ' (removed)' : ''} <b>${esc((r[id] || []).join(', ') || 'no answer')}</b></li>`).join('')}${r.other ? `<li>Anything else: <b>${esc(r.other)}</b></li>` : ''}</ul>`).join(''));
  }

  if (req.method === 'GET') {
    const all = await answers(), form = await loadForm();
    return res.status(200).json({ total: all.length, form, questions: form.questions.filter(q => !q.removed).map(({ id, q, opts }) => ({ q, counts: opts.map(o => [o, all.filter(r => (r[id] || []).includes(o)).length]) })) });
  }

  if (req.method === 'PUT') {
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch { return res.status(400).send('Bad'); } }
    const old = await loadForm();
    if (!b || b.rev !== old.rev) return res.status(409).send('Changed');
    const next = clean(b, old.rev);
    if (!next) return res.status(400).send('Bad');
    const opts = { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' };
    await put('surveyhist/' + old.rev + '.json', JSON.stringify(old), opts);
    await put('surveyform/current.json', JSON.stringify(next), opts);
    return res.status(200).send('ok');
  }

  if (req.method === 'POST') {
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch { return res.status(400).send('Bad'); } }
    const text = (v, n) => String(v || '').trim().slice(0, n);
    const row = { at: new Date().toISOString(), name: text(b && b.name, 80), chapter: text(b && b.chapter, 80), other: text(b && b.other, 500) };
    if (!row.name) return res.status(400).send('Name needed');
    for (const { id, max, opts } of (await loadForm()).questions) row[id] = [...new Set([].concat(b[id] || []))].filter(v => opts.includes(v)).slice(0, max);
    await put('survey/' + row.at.replace(/\W/g, '') + '-' + Math.random().toString(36).slice(2, 8), JSON.stringify(row), { access: 'private', addRandomSuffix: false, contentType: 'application/json' });
    return res.status(200).send('ok');
  }
  return res.status(404).send('Not found');
}
