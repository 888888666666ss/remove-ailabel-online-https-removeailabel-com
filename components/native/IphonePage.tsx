import {Section,Faq} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Rich} from './HomePage';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';

export default function IphonePage({content,config,route}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main" className="document guide">
 <Section level={1} className="reading" title={content.h1}><p className="text-lead"><Rich text={content.heroText}/></p>
 <nav className="ss-stack">{content.sections.map(s=><a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav></Section>
 {content.sections.map((s,i)=><Section key={s.id} className="reading" title={s.title} id={s.id} band={i%2===0}>
 <p><Rich text={s.body}/></p>
 {s.steps?.length?<ol className="directions ss-stack">{s.steps.map(step=><li key={step.title}><h3>{step.title}</h3><p><Rich text={step.body}/></p></li>)}</ol>:null}
 {s.items?.map(item=><div className="ss-stack" key={item.title}><h3>{item.title}</h3><p><Rich text={item.body}/></p></div>)}
 </Section>)}
 {content.faq?.length?<Section id="questions" className="reading" title={t.guideQuestions}><Faq items={content.faq}/></Section>:null}
 </main><SiteFooter config={config}/></>
}
