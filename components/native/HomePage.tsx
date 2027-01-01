import {HeroTool,Section,Faq,Closing} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import {Gps} from './Gps';
import type {NativeRouteProps} from './registry';
export function Rich({text}:{text:string}){return <>{text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((s,i)=>{if(s.startsWith("`")) return <code key={i}>{s.slice(1,-1)}</code>;const m=s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:s})}</>}
export default function HomePage({config,content,route}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main">
  <HeroTool title={content.h1} intro={<p><Rich text={content.heroText}/></p>}><Gps t={t}/></HeroTool>
  {content.sections.map((s,i)=>{
   const closing=s.body.match(/^\[([^\]]+)\]\(\/?#tool\)$/);
   if(closing)return <div key={s.id}>
    <Section id="questions" title={t.faq} className="reading"><Faq items={content.faq??[]}/></Section>
    <Closing id={s.id} title={s.title} action={<a className="ss-primary" href="#tool">{closing[1]}</a>}/>
   </div>;
   return <Section key={s.id} id={s.id} title={s.title} band={i%2===0} className="reading">
    <p><Rich text={s.body}/></p>
    {s.steps ? <div className="ss-scroll"><table aria-label={s.title}><tbody>{s.steps.map(step => <tr key={step.title}>
      <th scope="row">{step.title}</th><td><Rich text={step.body}/></td>
    </tr>)}</tbody></table></div> : <dl className="report-list">{s.items?.map(p=><div key={p.title}><dt>{p.title}</dt><dd><Rich text={p.body}/></dd></div>)}</dl>}
    {s.id==='report' && <a href="/jpeg-exif-gps/">Compare a portrait JPEG’s orientation before and after GPS removal</a>}
   </Section>;
  })}
 </main><SiteFooter config={config}/></>
}
