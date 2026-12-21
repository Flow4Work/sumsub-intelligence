import Workspace from '@/components/workspace';
import {redirect} from 'next/navigation';
export default async function Page({params}:{params:Promise<{route?:string[]}>}){const {route}=await params;// /reviews was retired on 2026-12-20; existing links land on the Overview, which still shows the review list.
if(route?.[0]==='growth-agent'||route?.[0]==='team-home'||route?.[0]==='reviews')redirect('/');const legacy:Record<string,string>={keywords:'search',communities:'demand',agencies:'channels','hot-deals':'competitors'};if(route?.[0]==='market-research'&&route[1]&&legacy[route[1]])redirect('/market-research/'+legacy[route[1]]);return <Workspace/>;}
