import {Document} from './Document';
import type {NativeRouteProps} from './registry';

export default function CookiesPage(props:NativeRouteProps){
 return <Document {...props} kind="cookies"></Document>
}
