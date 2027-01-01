'use client';
import {useEffect,useRef,useState} from 'react';
import {ToolFrame,PrimaryAction} from '@/components/Layout';
import type {Report} from '@/lib/jpeg';

type Photo={blob:Blob;name:string;report:Report;bytes:Uint8Array};
function usePreview(photo?:Photo){
 const [url,set]=useState('');
 useEffect(()=>{if(!photo){set('');return}const src=URL.createObjectURL(photo.blob);set(src);return ()=>URL.revokeObjectURL(src)},[photo]);
 return photo?url:'';
}
function View({photo,label}:{photo:Photo;label:string}){
 const url=usePreview(photo);
 const [display,set]=useState('Opening…');
 return <figure className="ss-stack workspace"><strong>{label}</strong>
 {url&&<img className="preview" src={url} alt={`${label} JPEG preview`} onLoad={e=>{const {naturalWidth:w,naturalHeight:h}=e.currentTarget;set(w===h?'Square':w<h?'Portrait':'Landscape')}} onError={()=>set('Preview unavailable')}/>}
 <figcaption>{display} · {photo.name}</figcaption></figure>
}
function Info({photo}:{photo:Photo}){
 const r=photo.report;
 return <div className="ss-stack"><p><strong>EXIF GPS:</strong> {r.gps?'Found':'Not found'}</p><p><strong>Orientation:</strong> {r.orientation??'Tag absent'}</p><p><strong>Stored:</strong> {r.width} × {r.height} px</p>
 {r.gps&&<p>{r.gpsFields.join(', ')||'GPS directory without fields'}</p>}</div>
}
export default function PortraitCheck(){
 const pick=useRef<HTMLInputElement>(null),check=useRef<HTMLInputElement>(null);
 const [source,start]=useState<Photo>(),[copy,output]=useState<Photo>(),[saved,reopen]=useState<Photo>();
 const [busy,wait]=useState(''),[error,fail]=useState('');
 const download=usePreview(copy);
 async function read(file?:File,recheck=false){
  if(busy)return;
  fail('');wait('Reading JPEG…');reopen(undefined);
  if(!recheck){start(undefined);output(undefined)}
  try{
   const {inspect}=await import('@/lib/jpeg');
   const blob=file??await (await fetch('/portrait.jpg')).blob();
   const bytes=new Uint8Array(await blob.arrayBuffer());
   const report=await inspect(bytes);
   (recheck?reopen:start)({bytes,report,blob,name:file?.name??'Lake sample'});
  }catch{fail(`${recheck?'Saved file':'Original'} not checked. Choose a readable JPEG with a supported EXIF layout.`)}finally{wait('')}
 }
 async function run(){
  if(!source||busy)return;
  wait('Checking the new copy…');fail('');
  try{
   const {clean}=await import('@/lib/jpeg');
   const {blob,result}=await clean(source.bytes,source.report);
   output({blob,report:result,bytes:new Uint8Array(await blob.arrayBuffer()),name:'portrait-copy.jpg'});
  }catch{fail('Could not verify a copy. Keep the original and try another JPEG.')}finally{wait('')}
 }
 const shown=saved??copy;
 const exact=saved&&copy&&saved.bytes.length===copy.bytes.length&&saved.bytes.every((v,i)=>v===copy.bytes[i]);
 const a=source?.report,b=shown?.report;
 return <ToolFrame id="tool" label="Portrait JPEG comparison" state={busy?'working':error?'error':copy?'success':'idle'} error="jpeg_check" input={<div className="ss-stack workspace">
 <input hidden ref={pick} type="file" accept="image/jpeg,.jpg,.jpeg" aria-label="Original JPEG" onChange={e=>{const f=e.target.files?.[0];if(f)void read(f);e.target.value=''}}/>
 {!source?<><PrimaryAction disabled={!!busy} onClick={()=>pick.current?.click()}>Choose a JPEG</PrimaryAction>
 <button className="quiet ss-cluster" disabled={!!busy} onClick={()=>read()}><img src="/portrait.jpg" alt="" width="42" height="60"/>Try the portrait sample</button></>:<>
 {!copy?<PrimaryAction data-jtbd-action="" disabled={!!busy} onClick={run}>{a?.gps?'Remove GPS':'Make a checked copy'}</PrimaryAction>:download&&<a className="ss-primary" download="portrait-copy.jpg" href={download}>Download JPEG copy</a>}
 {copy&&<><input hidden ref={check} aria-label="Saved JPEG" type="file" accept="image/jpeg,.jpg,.jpeg" onChange={e=>{const f=e.target.files?.[0];if(f)void read(f,true);e.target.value=''}}/><button className="quiet" disabled={!!busy} onClick={()=>check.current?.click()}>Check saved JPEG</button></>}
 <button className="quiet" disabled={!!busy} onClick={()=>{start(undefined);output(undefined);reopen(undefined);fail('')}}>Change photo</button></>}
 <div role="status">{busy||error}</div>
 </div>} result={source&&<div className="ss-stack workspace" aria-live="polite" data-tool-output={copy?'verified':undefined}>
 <div className={shown?'grid grid-cols-2 gap-related w-full':'ss-cluster'}><View photo={source} label="Original"/>{shown&&<View key={saved?'saved':'generated'} photo={shown} label={saved?'Saved file':'New copy'}/>}</div>
 <div className={shown?'grid grid-cols-2 gap-related w-full':'ss-cluster'}><div><strong>Original</strong><Info photo={source}/></div>{shown&&<div><strong>{saved?'Saved file':'New copy'}</strong><Info photo={shown}/></div>}</div>
 {a&&b&&<p><strong>{saved?exact?'Exact match to the generated copy.':'Different file. Do not rely on the generated report.':'Saved file not checked yet.'}</strong> {b.gps?'GPS present. Do not share.':a.gps?'Supported GPS absent in this comparison file.':'No supported GPS found in either file.'} {a.orientation==null||b.orientation==null?'No tag match confirmed.':a.orientation!==b.orientation?'Orientation changed.':a.orientation<1||a.orientation>8?'Unknown orientation value.':'Orientation values match.'} {a.width===b.width&&a.height===b.height?'Stored dimensions match.':'Stored dimensions differ.'} Check the top edge and left side by eye.</p>}
 </div>}/>;
}
