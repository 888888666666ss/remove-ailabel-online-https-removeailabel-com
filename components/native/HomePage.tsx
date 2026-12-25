import {HeroTool,Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import {Gps} from './Gps';
import type {NativeRouteProps} from './registry';
export function Rich({text}:{text:string}){return <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((s,i)=>{const m=s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:s})}</>}
export default function HomePage({config,content,route}:NativeRouteProps){return <><SiteHeader config={config} route={route}/><main id="main"><HeroTool title={content.h1} intro={<p><Rich text={content.heroText}/></p>}><Gps t={uiStringsFor(config.language)}/></HeroTool>{content.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i%2===0} className="reading"><p><Rich text={s.body}/></p>{(s.items||s.steps||[]).map((p,j)=><div className="ss-stack" key={j}><h3>{p.title}</h3><p><Rich text={p.body}/></p></div>)}{i===content.sections.length-1?<a className="ss-primary" href="#tool">{content.ctas[0].label}</a>:null}</Section>)}</main><SiteFooter config={config}/></>}