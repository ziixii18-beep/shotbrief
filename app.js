import {TYPES, newShot, newProject, sampleProject, normalizeProject, makePrompt, makeBatch, makeCsv, totalDuration} from './core.mjs';

const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'shotbrief.project.v1';
let project;
try { const saved=localStorage.getItem(STORAGE_KEY); project=saved ? normalizeProject(JSON.parse(saved)) : newProject(); }
catch { project=newProject(); }
const fields = [...document.querySelectorAll('[data-field]')];
function status(message) { $('#save-status').textContent=message; }
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(project)); status('Saved locally'); }
  catch { status('Local storage unavailable'); }
}
function drawFields() {fields.forEach(field=>field.value=project[field.dataset.field]??'');}
function refresh() {
  $('#shot-count').textContent=project.shots.length;
  $('#runtime').textContent=totalDuration(project)+'s';
  $('#aspect-metric').textContent=project.aspect||'—';
  const existing = $('#preview-select').value;
  const select = $('#preview-select');
  select.replaceChildren(new Option('All shots','all'),...project.shots.map((s,i)=>new Option((i+1)+'. '+(s.name||'Untitled shot'),s.id)));
  if ([...select.options].some(o=>o.value===existing)) select.value=existing;
  const shot=project.shots.find(s=>s.id===select.value);
  $('#prompt-preview').textContent=(shot ? makePrompt(project,shot) : makeBatch(project)) || 'Add details to generate your prompt.';
  $('#empty-shots').hidden=project.shots.length>0;
  save();
}
function renderShots() {
  const list=$('#shot-list'); list.replaceChildren();
  for (const [i,shot] of project.shots.entries()) {
    const fragment=$('#shot-template').content.cloneNode(true);
    const article=fragment.querySelector('.shot'); article.dataset.id=shot.id;
    article.querySelector('.shot-number').textContent=String(i+1).padStart(2,'0');
    article.querySelector('[data-shot-field="type"]').replaceChildren(...TYPES.map(t=>new Option(t,t)));
    for(const field of article.querySelectorAll('[data-shot-field]')) {
      const key=field.dataset.shotField; field.value=shot[key];
      field.addEventListener('input',()=>{shot[key]=key==='seconds'?Math.max(0,Math.min(3600,Number(field.value)||0)):field.value; refresh();});
    }
    article.querySelector('[data-action="up"]').disabled=i===0;
    article.querySelector('[data-action="down"]').disabled=i===project.shots.length-1;
    for(const btn of article.querySelectorAll('[data-action]')) btn.addEventListener('click',()=>{
      const action=btn.dataset.action;
      if(action==='up' && i>0) [project.shots[i-1],project.shots[i]]=[project.shots[i],project.shots[i-1]];
      if(action==='down' && i<project.shots.length-1) [project.shots[i],project.shots[i+1]]=[project.shots[i+1],project.shots[i]];
      if(action==='duplicate' && project.shots.length<100) {const {id,...details}=shot; project.shots.splice(i+1,0,newShot({...details,name:(shot.name||'Untitled shot')+' copy'}));}
      if(action==='delete') project.shots.splice(i,1);
      renderShots(); refresh();
    });
    list.append(fragment);
  }
}
function apply(value) {project=value;drawFields();renderShots();refresh();}
for(const field of fields) field.addEventListener('input',()=>{project[field.dataset.field]=field.value;refresh();});
$('#preview-select').addEventListener('change',refresh);
$('#add-shot').addEventListener('click',()=>{if(project.shots.length>=100){status('100-shot limit reached');return;}project.shots.push(newShot());renderShots();refresh();$('#shot-list article:last-child [data-shot-field="name"]').focus();});
$('#new-project').addEventListener('click',()=>{if(confirm('Start a new project? Export your current project first if you need it.'))apply(newProject());});
$('#sample').addEventListener('click',()=>{if(confirm('Replace this workspace with a sample project?'))apply(sampleProject());});
function download(text,ext,type) {
  const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=(project.title.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'shotbrief')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#export-txt').addEventListener('click',()=>download(makeBatch(project),'txt','text/plain;charset=utf-8'));
$('#export-csv').addEventListener('click',()=>download(makeCsv(project),'csv','text/csv;charset=utf-8'));
$('#export-json').addEventListener('click',()=>download(JSON.stringify(project,null,2),'json','application/json;charset=utf-8'));
$('#copy-prompt').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('#prompt-preview').textContent);status('Prompt copied');}
  catch{const sel=window.getSelection();const range=document.createRange();range.selectNodeContents($('#prompt-preview'));sel.removeAllRanges();sel.addRange(range);status('Selected prompt — press Ctrl+C');}
});
$('#import-json').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try{const next=normalizeProject(JSON.parse(await file.text()));if(confirm('Replace the current project with this imported project?'))apply(next);}
  catch(error){status('Import failed');alert('Could not import this project: '+error.message);}
  finally{event.target.value='';}
});
drawFields();renderShots();refresh();
