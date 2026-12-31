'use client';
import {useState,useEffect,useRef} from 'react';
import {ToolFrame,Dropzone,PrimaryAction} from '@/components/Layout';
import type {UiStrings} from '@/lib/ui-strings';
import type {Report} from '@/lib/jpeg';
type Source={file:File;bytes:Uint8Array;report:Report;preview:string;sample:boolean};
type Copy={report:Report;url:string};
function PinPhoto(){return <svg aria-hidden="true" width="104" height="86" viewBox="0 0 104 86"><path fill="#23251E" d="M4 18L79 7L89 70L13 81Z"/><path fill="white" stroke="#23251E" strokeWidth="3" d="M16 16H92V76H16Z"/><path fill="#23251E" d="M22 68L42 36L56 54L66 44L86 68Z"/><circle fill="#FFDB56" cx="31" cy="30" r="7"/><path fill="#A30C44" fillRule="evenodd" d="M82 49L67 30A19 19 0 1 1 98 30L88 25L95 33ZM82 13A8 8 0 1 0 82 29A8 8 0 1 0 82 13Z"/></svg>}
function Comparison({a,b,t}:{a:Report;b:Report;t:UiStrings}){
 const pairs=[[t.orient,a.orientation,b.orientation],[t.maker,a.make,b.make],[t.model,a.model,b.model],[t.date,a.date,b.date],[t.pixels,`${a.width} × ${a.height}`,`${b.width} × ${b.height}`]];
 return <div className="comparison ss-stack"><div className="ss-repel p-related" data-change={a.gps?'removed':'same'}><strong>{t.gps}</strong><span>{t.original}: {a.gps?t.found:t.missing}</span><b>{t.copy}: {b.gps?t.found:t.missing}</b></div>
 {a.gps&&!b.gps?<p><strong>{t.remove}: </strong>{a.gpsFields.join(', ')||t.directory}</p>:null}
 {pairs.map(([name,x,y])=>x!=null&&typeof x!=='object'&&x===y?<div key={name} className="ss-repel"><strong>{name}</strong><span>{t.original}: {String(x)}</span><span>{t.same}: {String(y)}</span></div>:null)}<p>{t.untested}</p></div>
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
   const m=await import('@/lib/jpeg');
   if(multiple){problem=t.single;throw Error()}
   const file=example?new File([await (await fetch('/lake.jpg')).blob()],'lake.jpg',{type:'image/jpeg'}):input!;
   problem=t.bad;const bytes=new Uint8Array(await file.arrayBuffer());problem=`${bytes.length}: ${Array.from(bytes.slice(0,8)).map(v=>v.toString(16)).join(" ")}, ${file.type}, ${file.name}. ${problem}`;const report=await m.inspect(bytes);
   if(id!==job.current)return;
   setSource({file,bytes,report,preview:URL.createObjectURL(file),sample:example});setCopy(undefined);
  }catch(e){if(id===job.current)setError(`${problem} ${String(e)}`)}finally{if(id===job.current)setBusy('')}
 }
 async function run(){
  if(!source||busy)return;
  const id=++job.current;setError('');setBusy(t.work);
  let problem=t.load;
  try{await paint();const m=await import('@/lib/jpeg');problem=t.unsafe;
   if(id!==job.current)return;const checked=await m.clean(source.bytes,source.report);if(id!==job.current)return;
   setCopy({url:URL.createObjectURL(checked.blob),report:checked.result});
  }catch{if(id===job.current)setError(problem)}finally{if(id===job.current)setBusy('')}
 }
 function reset(){job.current++;setBusy('');setSource(undefined);setCopy(undefined);setError('');save(false);setSample(false)}
 const state=error?'error':busy===t.work?'working':copy?'success':source?'ready':'idle';
 return <><div data-shipsite-sample={sample?'':undefined} data-capability="gps" data-operation="gps" data-state={state==='ready'?'idle':state} data-error={error?'jpeg':undefined}>
 <ToolFrame id="tool" label={t.run} state={state==='ready'?'idle':state} error={error?'jpeg':undefined} input={<>
 <input id="photo" type="file" name="photo" data-tool-input="photo" aria-label={t.choose} hidden ref={picker} accept="image/jpeg,.jpg,.jpeg" onChange={e=>{Object.assign(e.currentTarget,{shipsiteFileReady:select(e.target.files).then(paint)});e.target.value=''}}/>
 {busy?<div className="ss-stack workspace" data-view="working" role="status"><p>{source?.file.name}</p><h2>{busy}</h2><progress max={100} value={busy===t.work?65:20} aria-label={busy}/><button className="quiet" onClick={()=>{job.current++;setBusy('')}}>{t.cancel}</button></div>:!source?<><div onClick={e=>{if(!(e.target as Element).closest('button,label'))picker.current?.click()}} onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={()=>drag(false)} onDrop={e=>{e.preventDefault();drag(false);void select(e.dataTransfer.files)}}><Dropzone over={over}><PinPhoto/><strong className="text-lead">{t.drop}</strong><button className="ss-secondary" aria-controls="photo" onClick={()=>picker.current?.click()}>{t.choose}</button></Dropzone>
 </div><PrimaryAction aria-disabled="true" onClick={()=>picker.current?.click()}>{t.needed}</PrimaryAction></>:
 <div className="ss-stack workspace" data-view={copy?'result':'ready'}>
 {source.report.shortTable?<p className="problem">{t.damaged}</p>:null}
 {!copy?<>{!source.report.shortTable?<img className="preview" src={source.preview} alt=""/>:null}<h2>{source.report.gps?t.ready:t.none} {source.file.name}</h2><PrimaryAction data-jtbd-action="gps" onClick={run}>{source.report.gps?t.run:t.check}</PrimaryAction></>:<div className="ss-stack workspace result" data-tool-output="gps" role="status"><h2>{source.report.gps?t.done:t.noChange}</h2><p>{t.source}: {source.file.name}</p><a className="ss-primary" data-tool-download="jpeg" download={t.file} href={copy.url} onClick={()=>save(true)}>{t.save}</a><Comparison a={source.report} b={copy.report} t={t}/></div>}
 <button className="quiet" onClick={reset}>{t.again}</button>{saved&&!source.sample?<a href="/contact/">{t.feedback}</a>:null}</div>}
 {error?<p className="problem" role="alert" data-tool-output="gps">{error}</p>:null}</>}/></div>
 {demo&&!source&&!busy?<figure className="example" data-shipsite-sample=""><img src="/lake.jpg" alt={t.sampleAlt} width="1050" height="700"/><figcaption className="ss-stack"><h2>{t.sample}</h2><Comparison a={demo[0]} b={demo[1]} t={t}/><button className="quiet" onClick={()=>{document.getElementById('tool')?.scrollIntoView();void select(null,true)}}>{t.try}</button></figcaption></figure>:null}</>
}