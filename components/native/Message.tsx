'use client';
import {useState} from 'react';
import type {contactWords} from '@/lib/ui-strings';
export function Message({t}:{t:typeof contactWords}){
 const [status,setStatus]=useState('');
 const busy=status===t.sending;
 return <form className="message ss-stack" data-shipsite-contact onSubmit={async e=>{
 e.preventDefault(); if(busy)return;
 const form=e.currentTarget;
 setStatus(t.sending);
 try{
 const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),path:location.pathname})});
 if(!response.ok||!(await response.json()).ok) throw Error();
 form.reset(); setStatus(t.done);
 }catch{setStatus(t.failed)}
 }}>
 <label>{t.email}<input autoComplete="email" required type="email" name="email" maxLength={254} readOnly={busy}/></label>
 <label>{t.message}<textarea rows={5} required name="message" maxLength={4000} placeholder={t.hint} readOnly={busy}/></label>
 <button className="ss-primary" disabled={busy} type="submit">{busy?t.sending:t.submit}</button>
 <p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
}
