'use client';
import {usePathname} from 'next/navigation';
import {Header, Footer} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import type { NativeRouteProps } from '../native/registry';
type Props=Pick<NativeRouteProps,'config'> & {
 route?: NativeRouteProps['route'];
 currentPath?: string;
};
const normalize = (path: string) => path.replace(/\/$/, '');
export function SiteHeader({config,route,currentPath}:Props){
 const pathname = usePathname();
 const activePath = currentPath ?? pathname ?? route?.path;
 const t=uiStringsFor(config.language);
 const links=[...config.nav,...(config.footerGroups??[]).flatMap(g=>g.links).filter(l=>['/about/','/contact/'].includes(l.href)&&!config.nav.some(n=>n.href===l.href))];
 return <><a href="#main" className="skip">{t.skip}</a><Header brand={<a href="/" className="ss-brand ss-cluster text-lead wordmark"><img width="36" height="36" src={config.brandLogo??undefined} alt=""/><span>{t.brand}</span></a>} links={links.map(l=><a key={l.href} href={l.href} aria-current={activePath && normalize(activePath)===normalize(l.href)?'page':undefined}>{l.label}</a>)}/></>
}
export function SiteFooter({config}:Pick<Props,'config'>){
 const path=usePathname();
 const guide='/remove-location-from-photo-iphone/';
 const listed=(href:string)=>href!==guide || normalize(path??'')===normalize(guide);
 return <Footer smallprint={<><p>{config.footerNote}</p><a href="https://shipsite.ai">{uiStringsFor(config.language).credit}</a></>}>{(config.footerGroups??[]).map(g=><div className="ss-stack" key={g.title}><strong className="footer-heading">{g.title}</strong>{g.links.filter(l=>listed(l.href)).map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>
}