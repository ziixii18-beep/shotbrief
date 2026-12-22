export const FIELD = {
  title: 'Project title',
  audience: 'Audience / deliverable',
  direction: 'Creative direction',
  palette: 'Palette & materials',
  light: 'Lighting',
  aspect: 'Aspect ratio',
  constraints: 'Continuity & exclusions'
};
export const TYPES = ['Wide', 'Medium', 'Close-up', 'Macro', 'Detail', 'Overhead', 'POV', 'Custom'];
const clean = value => String(value ?? '').trim();
export function newShot(overrides = {}) {
  return {id: globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2), name:'', type:'Medium', subject:'', camera:'', seconds:5, notes:'', ...overrides};
}
export function newProject() {
  return {version:1, title:'', audience:'', direction:'', palette:'', light:'', aspect:'9:16', constraints:'', shots:[newShot()]};
}
export function sampleProject() {
  return {...newProject(), title:'Tactile Things', audience:'15-second ceramic product film', direction:'Quiet editorial product film, understated motion, tactile details', palette:'Off-white ceramic, olive-grey linen, pale stone', light:'Soft daylight from frame left, natural shadows', aspect:'9:16', constraints:'Same physical ceramic shape throughout; no text overlays, brand marks or additional props', shots:[
    newShot({name:'Opening / establish',type:'Wide',subject:'Handmade ceramic vessel centered on a pale stone plinth',camera:'Slow forward dolly, eye-level',seconds:5,notes:'Leave negative space around the vessel'}),
    newShot({name:'Texture study',type:'Macro',subject:'Glazed surface and fine handmade texture',camera:'Gentle lateral slide, shallow depth of field',seconds:5,notes:'Maintain exact glaze color'}),
    newShot({name:'Closing image',type:'Medium',subject:'Vessel against soft linen backdrop',camera:'Static hero frame with subtle light movement',seconds:5,notes:'Hold product clearly in silhouette'})
  ]};
}
export function normalizeProject(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.shots)) throw new TypeError('Invalid project file: expected a shots array.');
  const base = newProject();
  for (const key of Object.keys(FIELD)) if (typeof data[key] === 'string') base[key] = data[key];
  const seen = new Set();
  base.shots = data.shots.slice(0,100).map(item => {
    const s = item && typeof item === 'object' ? item : {};
    const id = clean(s.id);
    const shot = newShot({
      ...(id && !seen.has(id) ? {id} : {}),
      name: clean(s.name), type: TYPES.includes(s.type) ? s.type : 'Custom',
      subject: clean(s.subject), camera: clean(s.camera),
      seconds: Math.max(0, Math.min(3600, Number(s.seconds) || 0)),
      notes: clean(s.notes)
    });
    seen.add(shot.id); return shot;
  });
  return base;
}
export function makePrompt(project, shot) {
  const lines = [
    [null, clean(shot.subject)],
    ['Creative direction', clean(project.direction)],
    ['Framing', clean(shot.type)],
    ['Camera', clean(shot.camera)],
    ['Palette & materials', clean(project.palette)],
    ['Lighting', clean(project.light)],
    ['Aspect ratio', clean(project.aspect)],
    ['Continuity & exclusions', clean(project.constraints)],
    ['Shot-specific notes', clean(shot.notes)]
  ];
  return lines.filter(([,v])=>v).map(([k,v])=>k ? k+': '+v : v).join('\n');
}
export function makeBatch(project) {
  const title = clean(project.title)||'Untitled project';
  return [title, clean(project.audience), ...project.shots.map((s,i)=>'SHOT '+String(i+1).padStart(2,'0')+' — '+(clean(s.name)||'Untitled shot')+' | '+s.seconds+'s\n'+(makePrompt(project,s)||'[Add shot details]'))].filter(Boolean).join('\n\n');
}
const csvCell = v => '"'+String(v??'').replaceAll('"','""')+'"';
export function makeCsv(project) {
  const rows = [['Shot','Name','Type','Subject','Camera','Duration (s)','Notes','Prompt'], ...project.shots.map((s,i)=>[i+1,s.name,s.type,s.subject,s.camera,s.seconds,s.notes,makePrompt(project,s)])];
  return rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
}
export function totalDuration(project) {return project.shots.reduce((t,s)=>t+(Number(s.seconds)||0),0);}
