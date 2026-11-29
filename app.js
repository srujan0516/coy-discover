import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { profiles } from './seed.js';
const local = path => fileURLToPath(new URL(path,import.meta.url));
export function createApp(filename) {
  const db = new DatabaseSync(filename);
  db.exec('CREATE TABLE IF NOT EXISTS swipes (target INTEGER PRIMARY KEY, decision TEXT NOT NULL); CREATE TABLE IF NOT EXISTS incoming (profile INTEGER PRIMARY KEY)');
  const seed = db.prepare('INSERT OR IGNORE INTO incoming VALUES (?)');
  for (const id of [2,6,11,17,23,29]) seed.run(id);
  const app = express();
  app.use(express.json({limit:'4kb'}));
  app.use(['/feed','/swipe','/matches'],(req,res,next)=>{res.set('Cache-Control','no-store');next();});
  app.get('/feed',(req,res)=>{
    const seen = new Set(db.prepare('SELECT target FROM swipes').all().map(row=>row.target));
    res.json(profiles.filter(profile=>!seen.has(profile.id)));
  });
  app.post('/swipe',(req,res)=>{
    const {id,decision} = req.body ?? {};
    if (!profiles.some(profile=>profile.id===id) || !['like','pass'].includes(decision))
      return res.status(400).json({error:'Invalid profile or decision.'});
    const saved = db.prepare('INSERT OR IGNORE INTO swipes VALUES (?,?)').run(id,decision);
    if (!saved.changes) return res.status(409).json({error:'Already swiped.'});
    const matched = decision==='like' && Boolean(db.prepare('SELECT 1 FROM incoming WHERE profile=?').get(id));
    res.json({matched});
  });
  app.get('/matches',(req,res)=>{
    const rows = db.prepare("SELECT target FROM swipes JOIN incoming ON profile=target WHERE decision='like' ORDER BY swipes.rowid DESC").all();
    res.json(rows.map(row=>profiles.find(p=>p.id===row.target)));
  });
  for(const name of ['react','react-dom']) app.get('/vendor/'+name+'.js',(req,res)=>res.sendFile(local('./node_modules/'+name+'/umd/'+name+'.production.min.js')));
  app.use(express.static(local('./public')));
  return {app,close:()=>db.close()};
}
