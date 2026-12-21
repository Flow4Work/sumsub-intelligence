import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={ title:'Sumsub Intelligence',description:'Independent marketing automation portfolio for Sumsub.',icons:{icon:'/brand/sumsub-mark.svg'} };
export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="en" data-theme="light" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('sumsub-theme')==='dark'?'dark':'light'}catch(e){}"}}/>{children}</body></html>;
}