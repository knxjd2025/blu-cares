const DEFAULTS = [
  ['q1', 'Who do you most want to help?', 'Pick up to 2', 2, ['Kids', 'Seniors', 'Families in need', 'Veterans', 'Animals', 'Other']],
  ['q2', 'What kind of work do you like?', 'Pick all you like', 6, ['Pack food or supplies', 'Serve meals', 'Build or fix things', 'Clean up outside', 'Teach or mentor', 'Spend time with people']],
  ['q3', 'How often should we do it?', 'Pick 1', 1, ['2 times a year', '4 times a year', 'Every other month', 'Every month']],
  ['q4', 'When can you come?', 'Pick all that work', 4, ['Weekday morning', 'Weekday afternoon', 'Weekday evening', 'Saturday']],
  ['q5', 'How should chapters take part?', 'Pick 1', 1, ['Each chapter does its own', 'All chapters together', 'Some of both']],
  ['q6', 'Who should pick where we help?', 'Pick 1', 1, ['All members vote', 'Each chapter picks its own', 'A small team picks']],
  ['q7', 'Want to take on a role?', 'Pick 1', 1, ['Chapter captain', 'Help plan events', 'Just come help', 'I would rather just donate', 'Maybe later']]
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const DEFAULT_FORM = { rev: 0, intro: 'We mostly want to help in person. Tell us what you think.', questions: DEFAULTS.map(([id, q, , max, opts]) => ({ id, q, max, opts, removed: false })) };

export const SURVEY = String.raw`<section id="survey"><style>
#survey .box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin:10px 0}
#survey fieldset{border:0;padding:0;margin:0}#survey legend{font-weight:700;font-size:18px;padding:0}
#survey small{display:block;color:var(--soft);margin-bottom:6px}
#survey label.o{display:inline-flex;gap:6px;align-items:center;margin:4px 6px 4px 0;padding:8px 13px;border:1px solid var(--line);border-radius:20px;font-size:16px;color:var(--ink);cursor:pointer}
#survey label.o:has(:checked){border-color:var(--blue);background:var(--tint);font-weight:700}
#survey input[type=text],#survey input[type=number],#survey textarea{display:block;width:100%;font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px}
#survey button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:24px;padding:12px 22px;background:var(--blue);color:var(--card)}
#survey button.alt{background:none;border:2px dashed var(--blue);color:var(--blue);padding:8px 16px;margin:4px 6px 4px 0}
#survey .bar{display:flex;justify-content:space-between;gap:10px;font-size:15px;margin-top:4px}
#survey meter{width:100%;height:10px}#survey .gone{opacity:.55}
#survey [hidden]{display:none}
</style>
<h2>Survey</h2><p class="sub" id="sintro"></p>
<button type="button" class="alt" id="sedit">Edit survey</button>
<form id="sform"><div class="box"><label>Your name<input type="text" name="name" maxlength="80" required></label><label>Your chapter<input type="text" name="chapter" maxlength="80"></label></div>
<div id="sqs"><p class="sub">Loading questions...</p></div>
<div class="box"><label>Anything else? (ideas, other groups to help)<input type="text" name="other" maxlength="500"></label></div>
<button type="submit">Send my answers</button> <span id="smsg" role="status"></span></form>
<div id="seditor" hidden></div>
<details class="box"><summary><b>See live results</b> (<span id="scount">0</span> answers)</summary><div id="sres"></div></details>
<script>(()=>{const $=i=>document.getElementById(i),f=$('sform'),msg=$('smsg');let form=null,draft=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function render(){const keep=new Set([...f.querySelectorAll('#sqs input:checked')].map(i=>i.name+'|'+i.value));
$('sintro').textContent=form.intro;const box=$('sqs');box.textContent='';let n=0;
form.questions.filter(q=>!q.removed).forEach(q=>{const d=el('div','box'),s=el('fieldset');s.dataset.max=q.max;
s.append(el('legend','',(++n)+'. '+q.q),el('small','',q.max===1?'Pick 1':q.max>=q.opts.length?'Pick all you like':'Pick up to '+q.max));
q.opts.forEach(o=>{const l=el('label','o'),i=el('input');i.type=q.max===1?'radio':'checkbox';i.name=q.id;i.value=o;i.checked=keep.has(q.id+'|'+o);l.append(i,document.createTextNode(o));s.append(l)});
d.append(s);box.append(d)})}
function field(parent,label,value,tag,type,on){const l=el('label','',label),i=el(tag);if(type)i.type=type;i.value=value;if(tag==='textarea')i.rows=Math.max(3,String(value).split('\n').length+1);i.addEventListener('input',()=>on(i.value));l.append(i);parent.append(l)}
function editor(){const box=$('seditor');box.textContent='';const top=el('div','box');field(top,'Top line',draft.intro,'input','text',v=>draft.intro=v);box.append(top);
draft.questions.forEach((q,n)=>{const d=el('div','box'+(q.removed?' gone':''));field(d,'Question',q.q,'input','text',v=>q.q=v);
field(d,'Answers (one on each line)',q.opts.join('\n'),'textarea','',v=>q.opts=v.split('\n'));
field(d,'How many can they pick?',q.max,'input','number',v=>q.max=+v);
const x=el('button','alt',q.removed?'Put back':'Remove question');x.type='button';x.onclick=()=>{q.removed=!q.removed;editor()};d.append(x);box.append(d)});
const add=el('button','alt','+ Add a question');add.type='button';add.onclick=()=>{draft.questions.push({id:'n'+Date.now().toString(36),q:'',max:1,opts:['Yes','No','Maybe'],removed:false});editor();box.querySelectorAll('input[type=text]')[draft.questions.length].focus()};
const save=el('button','','Save changes');save.type='button';save.onclick=async()=>{save.disabled=true;
try{const r=await fetch('/survey/api',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(draft)});
if(r.status===409){note.textContent='Someone else saved first. Tap Cancel, then edit again.';save.disabled=false;return}
if(!r.ok)throw 0;close();await load();msg.textContent='Survey changes saved.'}catch(x){note.textContent='That did not save. Each question needs words and at least 2 answers.';save.disabled=false}};
const no=el('button','alt','Cancel');no.type='button';no.onclick=close;const note=el('p','sub');note.setAttribute('role','status');box.append(add,el('br'),save,document.createTextNode(' '),no,note)}
function close(){draft=null;$('seditor').hidden=true;f.hidden=false;$('sedit').hidden=false}
$('sedit').onclick=()=>{if(!form)return;draft=JSON.parse(JSON.stringify(form));f.hidden=true;$('sedit').hidden=true;$('seditor').hidden=false;editor()};
f.addEventListener('change',e=>{const s=e.target.closest('fieldset');if(s&&s.querySelectorAll(':checked').length>+s.dataset.max){e.target.checked=false}});
f.addEventListener('submit',async e=>{e.preventDefault();if(!form)return;const d=new FormData(f),b={name:d.get('name'),chapter:d.get('chapter'),other:d.get('other')};
form.questions.forEach(q=>b[q.id]=d.getAll(q.id));const btn=f.querySelector('button[type=submit]');btn.disabled=true;msg.textContent='Sending...';
try{const r=await fetch('/survey/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;f.reset();msg.textContent='Thank you! Your answers are saved.';load()}
catch(x){msg.textContent='That did not send. Please try again.'}btn.disabled=false});
async function load(){try{const r=await fetch('/survey/api',{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(!form||form.rev!==j.form.rev){form=j.form;render()}
const box=$('sres');$('scount').textContent=j.total;box.textContent='';
j.questions.forEach(q=>{const h=el('p');h.append(el('b','',q.q));box.append(h);q.counts.forEach(([o,n])=>{const row=el('div','bar');row.append(el('span','',o),el('b','',n));const m=el('meter');m.max=Math.max(1,j.total);m.value=n;m.setAttribute('aria-label',o);box.append(row,m)})})}catch(x){}}
load();setInterval(()=>{if(!document.hidden)load()},5000);})();</script></section>`;

const CSS = ':root{--bg:#f3f6fb;--card:#fff;--ink:#122039;--soft:#55637d;--line:#d9e1ee;--blue:#1f4fd8;--tint:#e8eefc}@media (prefers-color-scheme:dark){:root{--bg:#0d1424;--card:#152036;--ink:#eaf0fc;--soft:#a3b1cc;--line:#2a3856;--blue:#7ea2ff;--tint:#1d2c4d}}*{box-sizing:border-box}body{margin:0 auto;max-width:900px;padding:16px;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}.sub{color:var(--soft)}a{color:var(--blue)}';
export const shell = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>`;
export { esc };
