import {Document} from './Document';
import type {NativeRouteProps} from './registry';
import {Message} from './Message'; import {contactWords} from '@/lib/ui-strings';
export default function ContactPage(props:NativeRouteProps){
 return <Document {...props} kind="contact"><Message t={contactWords}/></Document>
}
