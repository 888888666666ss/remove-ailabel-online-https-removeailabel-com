import {HeroTool,Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import {Gps} from './Gps';
import {Recheck} from './Recheck';
import type {NativeRouteProps} from './registry';
export function Rich({text}:{text:string}){return <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((s,i)=>{const m=s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:s})}</>}
export default function HomePage({config,content,route}:NativeRouteProps){return <><SiteHeader config={config} route={route}/><main id="main"><HeroTool title={content.h1} intro={<p><Rich text={content.heroText}/></p>}><p>Choose a JPEG to make a copy without GPS on this device.</p><Gps t={uiStringsFor(config.language)}/></HeroTool><Recheck/>{content.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i%2===0} className="reading">{s.id==="verification" && <img src="/images/paired-cut.png" width="900" height="300" loading="lazy" alt=""/>}<p><Rich text={s.body}/></p>{s.steps ? (
  <div className="ss-scroll">
    <table aria-label={s.title}>
      <tbody>{s.steps.map(step => <tr key={step.title}>
        <th scope="row">{step.title}</th>
        <td><Rich text={step.body}/></td>
      </tr>)}</tbody>
    </table>
  </div>
) : (s.items||[]).map((p,j)=><div className="ss-stack" key={j}><h3>{p.title}</h3><p><Rich text={p.body}/></p></div>)}{i===content.sections.length-1?<a className="ss-primary" href="#tool">{content.ctas[0].label}</a>:null}</Section>)}</main><SiteFooter config={config}/></>}
