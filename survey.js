export const QUESTIONS = [
  ['q1', 'Who do you most want to help?', 'Pick up to 2', 2, ['Kids', 'Seniors', 'Families in need', 'Veterans', 'Animals', 'Other']],
  ['q2', 'What kind of work do you like?', 'Pick all you like', 6, ['Pack food or supplies', 'Serve meals', 'Build or fix things', 'Clean up outside', 'Teach or mentor', 'Spend time with people']],
  ['q3', 'How often should we do it?', 'Pick 1', 1, ['2 times a year', '4 times a year', 'Every other month', 'Every month']],
  ['q4', 'When can you come?', 'Pick all that work', 4, ['Weekday morning', 'Weekday afternoon', 'Weekday evening', 'Saturday']],
  ['q5', 'How should chapters take part?', 'Pick 1', 1, ['Each chapter does its own', 'All chapters together', 'Some of both']],
  ['q6', 'Who should pick where we help?', 'Pick 1', 1, ['All members vote', 'Each chapter picks its own', 'A small team picks']],
  ['q7', 'How do you want to pitch in?', 'Pick 1', 1, ['I will help lead', 'I will help plan', 'I will show up and work', 'I would rather just donate', 'Not sure yet']]
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const SURVEY = `<section id="survey"><style>
#survey .box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin:10px 0}
#survey fieldset{border:0;padding:0;margin:0}#survey legend{font-weight:700;font-size:18px;padding:0}
#survey small{display:block;color:var(--soft);margin-bottom:6px}
#survey label.o{display:inline-flex;gap:6px;align-items:center;margin:4px 6px 4px 0;padding:8px 13px;border:1px solid var(--line);border-radius:20px;font-size:16px;color:var(--ink);cursor:pointer}
#survey label.o:has(:checked){border-color:var(--blue);background:var(--tint);font-weight:700}
#survey input[type=text]{width:100%;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px}
#survey button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:24px;padding:12px 22px;background:var(--blue);color:var(--card)}
#survey .bar{display:flex;justify-content:space-between;gap:10px;font-size:15px;margin-top:4px}
#survey meter{width:100%;height:10px}
</style>
<h2>Survey</h2><p class="sub">We mostly want to help in person. Tell us what you think.</p>
<form id="sform"><div class="box"><label>Your name<input type="text" name="name" maxlength="80" required></label><label>Your chapter<input type="text" name="chapter" maxlength="80"></label></div>
${QUESTIONS.map(([id, q, hint, max, opts], i) => `<div class="box"><fieldset data-max="${max}"><legend>${i + 1}. ${esc(q)}</legend><small>${hint}</small>${opts.map(o => `<label class="o"><input type="${max === 1 ? 'radio' : 'checkbox'}" name="${id}" value="${esc(o)}">${esc(o)}</label>`).join('')}</fieldset></div>`).join('')}
<div class="box"><label>Anything else? (ideas, other groups to help)<input type="text" name="other" maxlength="500"></label></div>
<button type="submit">Send my answers</button> <span id="smsg" role="status"></span></form>
<details class="box"><summary><b>See live results</b> (<span id="scount">0</span> answers)</summary><div id="sres"></div></details>
<script>(()=>{const f=document.getElementById('sform'),msg=document.getElementById('smsg');
f.addEventListener('change',e=>{const s=e.target.closest('fieldset');if(s&&s.querySelectorAll(':checked').length>+s.dataset.max){e.target.checked=false}});
f.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(f),b={name:d.get('name'),chapter:d.get('chapter'),other:d.get('other')};
for(let i=1;i<8;i++)b['q'+i]=d.getAll('q'+i);const btn=f.querySelector('button');btn.disabled=true;msg.textContent='Sending...';
try{const r=await fetch('/survey/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;f.reset();msg.textContent='Thank you! Your answers are saved.';load()}
catch(x){msg.textContent='That did not send. Please try again.'}btn.disabled=false});
async function load(){try{const r=await fetch('/survey/api',{cache:'no-store'});if(!r.ok)return;const j=await r.json(),box=document.getElementById('sres');document.getElementById('scount').textContent=j.total;box.textContent='';
j.questions.forEach(q=>{const h=document.createElement('p');h.innerHTML='<b></b>';h.firstChild.textContent=q.q;box.append(h);q.counts.forEach(([o,n])=>{const row=document.createElement('div');row.className='bar';const a=document.createElement('span'),c=document.createElement('b');a.textContent=o;c.textContent=n;row.append(a,c);const m=document.createElement('meter');m.max=Math.max(1,j.total);m.value=n;m.setAttribute('aria-label',o);box.append(row,m)})})}catch(x){}}
load();setInterval(()=>{if(!document.hidden)load()},5000);})();</script></section>`;

const CSS = ':root{--bg:#f3f6fb;--card:#fff;--ink:#122039;--soft:#55637d;--line:#d9e1ee;--blue:#1f4fd8;--tint:#e8eefc}@media (prefers-color-scheme:dark){:root{--bg:#0d1424;--card:#152036;--ink:#eaf0fc;--soft:#a3b1cc;--line:#2a3856;--blue:#7ea2ff;--tint:#1d2c4d}}*{box-sizing:border-box}body{margin:0 auto;max-width:900px;padding:16px;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}.sub{color:var(--soft)}a{color:var(--blue)}';
export const shell = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>`;
export { esc };
