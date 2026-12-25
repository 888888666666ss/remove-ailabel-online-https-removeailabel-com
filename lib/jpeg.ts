import exifr from 'exifr';

function requireSafe(ok: unknown): asserts ok {
  if (!ok) throw new Error('unsafe');
}
type Span = [number,number];
type Plan = {gps:boolean; orientation?:number; edits:Span[]; pointer:number; end:number; scan:number; width:number; height:number};

// Read TIFF offsets relative to the APP1 header. Plan edits, never move data
// referenced by MakerNotes, thumbnails or the retained directories.
function directory(bytes:Uint8Array, start:number, limit:number, plan:Plan){
  const v=new DataView(bytes.buffer,bytes.byteOffset+start,limit-start);
  const little=v.getUint16(0)===0x4949;
  requireSafe(little || v.getUint16(0)===0x4d4d);
  const u16=(i:number)=>v.getUint16(i,little);
  const u32=(i:number)=>v.getUint32(i,little);
  requireSafe(u16(2)===42);
  const kept:Span[]=[[start,start+8]], visited=new Set<number>();
  function span(i:number,n:number,gps:boolean){
    requireSafe(i>=8 && n>0 && i+n<=v.byteLength);
    (gps?plan.edits:kept).push([start+i,start+i+n]);
  }
  function visit(i:number,kind:'root'|'gps'|'other'){
    requireSafe(!visited.has(i)&&visited.size<40); visited.add(i);
    const gps=kind==='gps', count=u16(i), end=i+2+count*12;
    span(i,end+4-i,gps);
    let thumb=0,length=0;
    for(let j=i+2;j<end;j+=12){
      const tag=u16(j), type=u16(j+2), n=u32(j+4), offset=u32(j+8);
      const unit=[0,1,1,2,4,8,1,1,2,4,8,4,8,4][type];
      requireSafe(unit);
      if(n*unit>4) span(offset,n*unit,gps);
      if(tag===0x8825){
        requireSafe(kind==='root'&&!plan.gps&&type===4&&n===1);
        plan.gps=true;plan.pointer=start+j;plan.end=start+end;
        visit(offset,'gps');
      } else if(tag===0x8769||tag===0xa005){
        requireSafe(!gps&&type===4&&n===1);visit(offset,'other');
      } else if(tag===0x112&&kind==='root'){
        requireSafe(type===3&&n===1&&plan.orientation===undefined);
        plan.orientation=u16(j+8);
      } else if(tag===0x201) thumb=offset;
      else if(tag===0x202) length=offset;
      else requireSafe(![0x111,0x14a,0x144].includes(tag));
    }
    if(thumb||length) span(thumb,length,false);
    const next=u32(end);
    if(next){requireSafe(!gps);visit(next,'other')}
  }
  const root=u32(4);visit(root,'root');
  if(plan.gps){
    const first=start+root;
    for(const [a,b] of kept){
      if(a!==first) requireSafe(b<=first||a>=plan.end+4);
      for(const [x,y] of plan.edits) requireSafe(x>=b||y<=a);
    }
    return {count:first,little};
  }
}
export async function inspect(bytes:Uint8Array){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  requireSafe(view.getUint16(0)===0xffd8);
  const plan:Plan={gps:false,edits:[],pointer:0,end:0,scan:0,width:0,height:0};
  let found=false,ended=false,root;
  for(let p=2;p<bytes.length;){
    requireSafe(bytes[p]===255);
    while(bytes[p]===255)p++;
    const marker=bytes[p++];
    if(marker===217){ended=true;break}
    const size=view.getUint16(p), limit=p+size;
    requireSafe(size>=2&&limit<=bytes.length);
    if(marker===225&&view.getUint32(p+2)===0x45786966){
      requireSafe(!plan.scan&&!found&&view.getUint16(p+6)===0);found=true;
      root=directory(bytes,p+8,limit,plan);
    }
    if([192,193,194].includes(marker)){
      plan.height=view.getUint16(p+3);plan.width=view.getUint16(p+5);
    }
    if(marker===218){
      if(!plan.scan)plan.scan=p-2;
      p=limit;
      while(p<bytes.length){
        if(bytes[p]!==255){p++;continue}
        if(bytes[p+1]===0 || (bytes[p+1]>=208&&bytes[p+1]<=215)){p+=2;continue}
        break;
      }
      requireSafe(p>limit);
    }else p=limit;
  }
  requireSafe(ended&&plan.scan&&plan.width&&plan.height);
  const tags=await exifr.parse(bytes,{translateValues:false,reviveValues:false,pick:['Orientation','Make','Model','DateTimeOriginal','GPSLatitude','GPSLongitude']});
  requireSafe(plan.orientation===tags?.Orientation);
  if(!plan.gps) requireSafe(tags?.GPSLatitude==null&&tags?.GPSLongitude==null);
  return {...plan,root,make:tags?.Make,model:tags?.Model,date:tags?.DateTimeOriginal};
}
export type Report=Awaited<ReturnType<typeof inspect>>;
export async function clean(bytes:Uint8Array,old:Report){
  const out=bytes.slice();
  if(old.gps){
    requireSafe(old.root);
    const {count,little}=old.root;
    const view=new DataView(out.buffer);
    // Compact IFD0 by one entry including its trailing next-directory pointer.
    view.setUint16(count,view.getUint16(count,little)-1,little);
    out.copyWithin(old.pointer,old.pointer+12,old.end+4);
    out.fill(0,old.end-8,old.end+4);
    for(const [a,b] of old.edits) out.fill(0,a,b);
  }
  const blob=new Blob([out],{type:'image/jpeg'});
  const check=new Uint8Array(await blob.arrayBuffer());
  const result=await inspect(check);
  requireSafe(!result.gps&&result.orientation===old.orientation&&result.scan===old.scan&&bytes.length===check.length);
  for(let i=old.scan;i<bytes.length;i++)requireSafe(bytes[i]===check[i]);
  return {blob,result};
}
