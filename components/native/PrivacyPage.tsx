import {Document} from './Document';
import type {NativeRouteProps} from './registry';

export default function PrivacyPage(props:NativeRouteProps){
 return <Document {...props} kind="privacy"><nav className="ss-cluster">{props.content.sections.map(s=><a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav></Document>
}
