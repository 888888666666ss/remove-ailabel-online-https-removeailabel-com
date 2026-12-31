import {Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {uiStringsFor,contactWords} from '@/lib/ui-strings';
import {Rich} from './HomePage';
import type {NativeRouteProps} from './registry';
import type {ReactNode} from 'react';
export function Document({config,route,content,children,kind}:NativeRouteProps & {children?:ReactNode;kind:string}){
 const t=uiStringsFor(config.language);
 const measured = kind === "cookies" || kind === "privacy";
 const reading = measured ? "reading policy-copy" : "reading";
 return <><SiteHeader config={config} route={route}/><main id="main" className={'document '+kind}>
 <Section level={1} title={content.h1} className={reading} aside={kind==="contact"?children:undefined}><p className="text-lead"><Rich text={content.heroText}/></p>{kind!=="contact" && children}</Section>
 {kind === 'terms' ? <Section band className="reading">
   <div className="ss-scroll"><table className="reference-table" aria-label={content.h1}>
     <tbody>{content.sections.map(s=><tr key={s.id} id={s.id}>
       <th scope="row"><h2 id={`${s.id}-title`}>{s.title}</h2></th>
       <td><Rich text={s.body}/></td>
     </tr>)}</tbody>
   </table></div>
   <a href="/">{contactWords.tool}</a>
 </Section> : content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} className={reading} band={kind==='method'?i===0:kind==='contact'?i===0:i%2===0}>
 <p><Rich text={s.body}/></p>
 {kind === "method" && s.id === "method" ? <img src="/images/twins.png" width="900" height="288" alt={t.twins}/> : null}
 {s.items?.map(item=><div key={item.title}><h3>{item.title}</h3><p><Rich text={item.body}/></p></div>)}
 {i===content.sections.length-1&&!content.sections.some(x=>x.body.includes('](/)'))?<a href="/">{contactWords.tool}</a>:null}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
