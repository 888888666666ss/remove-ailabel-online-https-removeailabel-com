'use client';
import {useState,useEffect,useRef} from 'react';
import {ToolFrame,Dropzone,PrimaryAction} from '@/components/Layout';
import type {UiStrings} from '@/lib/ui-strings';
import type {Report} from '@/lib/jpeg';
type Source={file:File;bytes:Uint8Array;report:Report;preview:string;sample:boolean};
type Copy={report:Report;url:string};
function PinPhoto(){return <svg aria-hidden="true" width="112" height="84" viewBox="0 0 112 84"><rect x="9" y="9" width="89" height="63" rx="6" fill="#ffda46" transform="rotate(-9 54 41)"/><rect x="16" y="14" width="87" height="62" rx="5" fill="white" stroke="#103932" strokeWidth="4"/><path d="M23 68L47 37 68 58 79 45 96 68Z" fill="#103932"/><circle cx="33" cy="31" r="6" fill="#ffda46"/><g transform="translate(64 -2) scale(.78)"><circle cx="32" cy="25" r="25" fill="#ffda46"/><path fill="#103932" fillRule="evenodd" d="M13 34A21 21 0 1 1 51 34ZM24 25a8 8 0 1 0 16 0 8 8 0 1 0-16 0M16 41h32L32 57Z"/></g></svg>}
function Comparison({a,b,t}:{a:Report;b:Report;t:UiStrings}){
 const pairs=[[t.orient,a.orientation,b.orientation],[t.model,a.model,b.model],[t.date,a.date,b.date],[t.pixels,`${a.width} × ${a.height}`,`${b.width} × ${b.height}`]];
 return <div className="comparison ss-stack"><div className="ss-repel p-related" data-change={a.gps?'removed':'same'}><strong>{t.gps}</strong><span>{t.original}: {a.gps?t.found:t.missing}</span><b>{t.copy}: {a.gps?t.remove:t.missing}</b></div>{pairs.map(([name,x,y])=>x!=null&&typeof x!=='object'&&x===y?<div key={name} className="ss-repel"><strong>{name}</strong><span>{t.original}: {String(x)}</span><span>{t.same}: {String(y)}</span></div>:null)}<p>{t.untested}</p></div>
}
const paint=()=>new Promise<void>(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())));
export function Gps({t}:{t:UiStrings}){
 const picker=useRef<HTMLInputElement>(null), job=useRef(0);
 const [source,setSource]=useState<Source>(),[copy,setCopy]=useState<Copy>(),[error,setError]=useState(''),[busy,setBusy]=useState(''),[over,drag]=useState(false),[demo,setDemo]=useState<[Report,Report]>(),[saved,save]=useState(false),[sample,setSample]=useState(false);
 useEffect(()=>()=>{if(source)URL.revokeObjectURL(source.preview)},[source]);
 useEffect(()=>()=>{if(copy)URL.revokeObjectURL(copy.url)},[copy]);
 useEffect(()=>{let current=true;void (async()=>{try{const m=await import('@/lib/jpeg');const bytes=new Uint8Array(await (await fetch('/lake.jpg')).arrayBuffer());const a=await m.inspect(bytes),b=await m.clean(bytes,a);if(current)setDemo([a,b.result])}catch{ /* Optional example, never affects a visitor file. */ }})();return ()=>{current=false}},[]);
 async function select(files?:FileList|null,example=false){
  if(!example&&!files?.length)return;
  const input=files?.[0],multiple=(files?.length??0)>1;
  const id=++job.current;setSample(example);setError('');setBusy(t.read);save(false);
  let problem=t.load;
  try{
   const m=await import('@/lib/jpeg');problem=t.bad;
   if(multiple){problem=t.single;throw Error()}
   const file=example?new File([await (await fetch('/lake.jpg')).blob()],'lake.jpg',{type:'image/jpeg'}):input!;
   const bytes=new Uint8Array(await file.arrayBuffer());const report=await m.inspect(bytes);
   if(id!==job.current)return;
   setSource({file,bytes,report,preview:URL.createObjectURL(file),sample:example});setCopy(undefined);
  }catch{if(id===job.current)setError(problem)}finally{if(id===job.current)setBusy('')}
 }
 async function run(){
  if(!source||busy)return;
  const id=++job.current;setError('');setBusy(t.work);
  let problem=t.load;
  try{await paint();const m=await import('@/lib/jpeg');problem=t.unsafe;
   const checked=await m.clean(source.bytes,source.report);if(id!==job.current)return;
   setCopy({url:URL.createObjectURL(checked.blob),report:checked.result});
  }catch{if(id===job.current)setError(problem)}finally{if(id===job.current)setBusy('')}
 }
 function reset(){job.current++;setBusy('');setSource(undefined);setCopy(undefined);setError('');save(false);setSample(false)}
 const state=error?'error':busy===t.work?'working':copy?'success':source?'ready':'idle';
 return <><div data-shipsite-sample={sample?'':undefined} data-capability="gps-copy" data-operation="gps-copy" data-state={state} data-error={error?'jpeg':undefined}>
 <ToolFrame id="tool" label={t.run} state={state==='ready'?'idle':state} error={error?'jpeg':undefined} input={<>
 <input id="photo" type="file" name="photo" data-tool-input="photo" aria-label={t.choose} hidden ref={picker} accept="image/jpeg,.jpg,.jpeg" onChange={e=>{Object.assign(e.currentTarget,{shipsiteFileReady:select(e.target.files).then(paint)});e.target.value=''}}/>
 {busy?<div className="ss-stack workspace" data-view="working" role="status"><p>{source?.file.name}</p><h2>{busy}</h2><progress max={100} value={source?65:20} aria-label={busy}/><button className="quiet" onClick={()=>{job.current++;setBusy('')}}>{t.cancel}</button></div>:!source?<div onClick={e=>{if(!(e.target as Element).closest('button,label'))picker.current?.click()}} onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={()=>drag(false)} onDrop={e=>{e.preventDefault();drag(false);void select(e.dataTransfer.files)}}><Dropzone over={over}><PinPhoto/><PrimaryAction aria-controls="photo" onClick={()=>picker.current?.click()}>{t.choose}</PrimaryAction><label htmlFor="photo">{t.drop}</label></Dropzone></div>:
 <div className="ss-stack workspace" data-view={copy?'result':'ready'}>
 {!copy?<><img className="preview" src={source.preview} alt=""/><h2>{source.report.gps?t.ready:t.none} {source.file.name}</h2><PrimaryAction data-jtbd-action="gps-copy" onClick={run}>{source.report.gps?t.run:t.check}</PrimaryAction></>:<div className="ss-stack workspace" data-tool-output="gps-copy" role="status"><h2>{source.report.gps?t.done:t.noChange}</h2><a className="ss-primary" download={t.file} href={copy.url} onClick={()=>save(true)}>{t.save}</a><Comparison a={source.report} b={copy.report} t={t}/></div>}
 <button className="quiet" onClick={reset}>{t.again}</button>{saved&&!source.sample?<a href="/contact/">{t.feedback}</a>:null}</div>}
 {error?<p className="problem" role="alert" data-tool-output="gps-copy">{error}</p>:null}</>}/></div>
 {demo&&!source&&!busy?<figure className="example" data-shipsite-sample=""><img src="/lake.jpg" alt={t.sampleAlt} width="1050" height="700"/><figcaption className="ss-stack"><h2>{t.sample}</h2><Comparison a={demo[0]} b={demo[1]} t={t}/><button className="quiet" onClick={()=>{document.getElementById('tool')?.scrollIntoView();void select(null,true)}}>{t.try}</button></figcaption></figure>:null}</>
}