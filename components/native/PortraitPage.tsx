import {HeroTool,Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {Rich} from './HomePage';
import type {NativeRouteProps} from './registry';
import PortraitCheck from './PortraitCheck';

export default function PortraitPage({config,content,route}:NativeRouteProps){
 return <><SiteHeader config={config} route={route}/><main id="main">
 <HeroTool title={content.h1} intro={<p>{content.heroText}</p>}><PortraitCheck/></HeroTool>
 {content.sections.map((s,i)=><Section key={s.id} id={s.id} className="reading" title={s.title} band={i%2===0}>
 <p><Rich text={s.body}/></p>
 {s.steps&&<div className="ss-scroll"><table aria-label={s.title}><tbody>{s.steps.map(step=><tr key={step.title}><th scope="row">{step.title}</th><td>{step.body}</td></tr>)}</tbody></table></div>}
 {s.items?.map(item=><div key={item.title} className="ss-stack"><h3>{item.title}</h3><p><Rich text={item.body}/></p></div>)}
 {i===1&&<a href="/portrait.jpg" download="lake-portrait.jpg">Download the original sample JPEG</a>}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
