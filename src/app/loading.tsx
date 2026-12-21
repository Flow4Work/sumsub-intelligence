'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {WorkspaceSkeleton} from '@/components/workspace-skeleton';
import type {Lang} from '@/lib/types';
export default function Loading(){
 const pathname=usePathname()||'/';
 const [section,part]=pathname.split('/').filter(Boolean);
 const [lang,setLang]=useState<Lang>('en');
 useEffect(()=>{const timer=setTimeout(()=>setLang(localStorage.getItem('sumsub-language')==='ko'?'ko':'en'),0);return()=>clearTimeout(timer)},[]);
 return <div className="workspace"><aside className="sidebar" aria-hidden="true"><div className="ws-route-sidebar"><img src="/brand/sumsub-mark.svg" alt="" width="76"/><span className="ws-route-sidebar-label">US / EU</span><div className="ws-sk"><span className="ws-sk-bar"/><span className="ws-sk-bar"/><span className="ws-sk-bar"/></div></div></aside><div className="workspace-body"><main className="page-content"><WorkspaceSkeleton section={section} part={part} lang={lang}/></main></div></div>;
}