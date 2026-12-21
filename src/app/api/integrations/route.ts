import {requireActor} from '@/lib/session';
import {checkOrigin,respondError,WorkspaceError} from '@/lib/store';
import {stateLabel,type ConnectionInfo,type ConnectionState,type Provider} from '@/lib/integration-catalog';
import {visibleProviders} from '@/lib/integration-profile';
import {baiConfig,glmConfig,loadServerEnv,probeAiProvider,readConnectionStatus,recordConnectionStatus,savedCredentials,writeSavedCredentials} from '@/lib/ai-connections';
import {createHmac} from 'node:crypto';
export const dynamic='force-dynamic';export const runtime='nodejs';

const codeFor=(state:ConnectionState)=>{
 switch(state){
  case 'invalid_credentials':return 'invalidCredentials';
  case 'quota':return 'quotaExceeded';
  case 'rate_limited':return 'rateLimited';
  default:return 'connectionFailed';
 }
};

function view():ConnectionInfo[]{
 const saved=savedCredentials(),status=readConnectionStatus(),env=loadServerEnv();
 return visibleProviders().map((p):ConnectionInfo=>{
  const own=saved[p.id];
  const configured=p.keys.every(k=>!!(own?.values[k]||env[k]));
  const source:ConnectionInfo['source']=own?'saved':configured?'env':'none';
  const rec=status[p.id];
  let state:ConnectionState='not_connected';
  if(configured) state=rec?rec.state:'not_verified';
  return {
   id:p.id,configured,source,state,status:stateLabel(state),
   verifiedAt:configured&&rec?.state==='connected'?rec.checkedAt:undefined,
   checkedAt:configured?rec?.checkedAt:undefined,
   detail:configured?rec?.detail:undefined,
   model:p.group==='ai'?(rec?.model||(p.id==='glm'?glmConfig(env).model:baiConfig(env).model)):undefined,
  };
 });
}

class ProbeFailure extends Error{constructor(public state:ConnectionState,public detail:string,public httpStatus?:number){super(detail);}}

async function probeOther(p:Provider,v:Record<string,string>):Promise<void>{
 const request=async(url:string,options:RequestInit={})=>{
  const opts:RequestInit=options.signal?options:{...options,signal:AbortSignal.timeout(15000)};
  const r=await fetch(url,{...opts,redirect:'error'});
  if(!r.ok) throw new ProbeFailure(r.status===429||r.status===402?'quota':r.status===401||r.status===403?'invalid_credentials':'error','HTTP '+r.status,r.status);
  return r.json();
 };
 const post=(url:string,headers:Record<string,string>,body:unknown)=>request(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 let valid=false;
 switch(p.id){
  case 'naver':{const d=await request('https://naverapihub.apigw.ntruss.com/search/v1/blog?query=Sumsub&display=1',{headers:{'X-NCP-APIGW-API-KEY-ID':v.NAVER_API_HUB_CLIENT_ID,'X-NCP-APIGW-API-KEY':v.NAVER_API_HUB_CLIENT_SECRET}});valid=Array.isArray(d.items);break;}
  case 'ads':{const stamp=String(Date.now()),signature=createHmac('sha256',v.NAVER_SEARCH_ADS_SECRET_KEY).update(stamp+'.GET./keywordstool').digest('base64');const d=await request('https://api.searchad.naver.com/keywordstool?hintKeywords=Sumsub&showDetail=1',{headers:{'X-Timestamp':stamp,'X-API-KEY':v.NAVER_SEARCH_ADS_API_KEY,'X-Customer':v.NAVER_SEARCH_ADS_CUSTOMER_ID,'X-Signature':signature}});valid=Array.isArray(d.keywordList);break;}
  case 'youtube':{const d=await request('https://www.googleapis.com/youtube/v3/search?'+new URLSearchParams({part:'snippet',q:'Sumsub',type:'video',maxResults:'1',key:v.YOUTUBE_API_KEY}));valid=Array.isArray(d.items);break;}
  case 'serper':{const d=await post('https://google.serper.dev/search',{'X-API-KEY':v.SERPER_API_KEY},{q:'Sumsub',num:1});valid=Array.isArray(d.organic);break;}
  case 'tavily':{const d=await post('https://api.tavily.com/search',{Authorization:'Bearer '+v.TAVILY_API_KEY},{query:'Sumsub',max_results:1});valid=Array.isArray(d.results);break;}
  case 'exa':{const d=await post('https://api.exa.ai/search',{'x-api-key':v.EXA_API_KEY},{query:'Sumsub',numResults:1});valid=Array.isArray(d.results);break;}
  case 'firecrawl':{const d=await post('https://api.firecrawl.dev/v2/scrape',{Authorization:'Bearer '+v.FIRECRAWL_API_KEY},{url:'https://sumsub.com/',formats:['markdown'],onlyMainContent:true});valid=d.success===true&&typeof d.data?.markdown==='string';break;}
  case 'jina':{const d=await request('https://r.jina.ai/https://sumsub.com/',{headers:{Authorization:'Bearer '+v.JINA_API_KEY,Accept:'application/json','X-Return-Format':'markdown'}});valid=typeof d.data?.content==='string'&&d.data.content.length>0;break;}
 }
 if(!valid) throw new ProbeFailure('error','Empty or unexpected provider response');
}

type ProbeResultLite={id:Provider['id'];state:ConnectionState;detail?:string;model?:string;checkedAt:string};

async function probeOne(p:Provider,v:Record<string,string>):Promise<ProbeResultLite>{
 const checkedAt=new Date().toISOString();
 if(p.id==='glm'||p.id==='bai'){
  const result=await probeAiProvider(p.id,v[p.keys[0]]);
  return {id:p.id,state:result.state,detail:result.detail,model:result.model,checkedAt:result.checkedAt};
 }
 const started=Date.now();
 try{
  await probeOther(p,v);
  const result:ProbeResultLite={id:p.id,state:'connected',detail:'Live call succeeded',checkedAt};
  recordConnectionStatus(p.id,{state:'connected',detail:result.detail,latencyMs:Date.now()-started,checkedAt});
  return result;
 }catch(error:unknown){
  const failure=error instanceof ProbeFailure?error:new ProbeFailure('unreachable','Network error');
  recordConnectionStatus(p.id,{state:failure.state,detail:failure.detail,httpStatus:failure.httpStatus,latencyMs:Date.now()-started,checkedAt});
  return {id:p.id,state:failure.state,detail:failure.detail,checkedAt};
 }
}

function valuesFor(p:Provider,raw:Record<string,unknown>|undefined):Record<string,string>{
 const saved=savedCredentials()[p.id],env=loadServerEnv(),values:Record<string,string>={};
 for(const k of p.keys){
  const input=raw?.[k];
  if(input!==undefined&&typeof input!=='string') throw new WorkspaceError('invalidInput',400);
  const value=(typeof input==='string'?input.trim():'')||saved?.values[k]||env[k];
  if(!value||value.length>4096||/[\r\n\x00]/.test(value)) throw new WorkspaceError('missingCredentials',422);
  values[k]=value;
 }
 return values;
}

export async function GET(){
 try{
  const actor=await requireActor();if(actor.role!=='Owner')throw new WorkspaceError('forbidden',403);
  return Response.json({connections:view()},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return respondError(e);}
}

export async function POST(request:Request){
 try{
  checkOrigin(request);const actor=await requireActor();if(actor.role!=='Owner')throw new WorkspaceError('forbidden',403);
  if(Number(request.headers.get('content-length'))>16384)throw new WorkspaceError('invalidInput',400);
  const body=await request.json().catch(()=>({})) as {id?:string;action?:string;values?:Record<string,unknown>};
  const visible=visibleProviders();
  if(body.action==='probe'){
   // Every status shown in Settings comes from an actual call made here.
   const targets=body.id?visible.filter(p=>p.id===body.id):visible;
   if(!targets.length) throw new WorkspaceError('invalidInput',400);
   const results:ProbeResultLite[]=[];
   for(const p of targets){
    let values:Record<string,string>;
    try{values=valuesFor(p,undefined);}catch{results.push({id:p.id,state:'not_connected',detail:'API key missing',checkedAt:new Date().toISOString()});continue;}
    results.push(await probeOne(p,values));
   }
   return Response.json({connections:view(),results},{headers:{'Cache-Control':'private, no-store'}});
  }
  const p=visible.find(x=>x.id===body.id);
  if(!p||!['test','save'].includes(body.action||''))throw new WorkspaceError('invalidInput',400);
  const values=valuesFor(p,body.values);
  const result=await probeOne(p,values);
  if(result.state!=='connected'){
   return Response.json({error:codeFor(result.state),detail:result.detail,connections:view()},{status:422,headers:{'Cache-Control':'private, no-store'}});
  }
  if(body.action==='save'){
   const all=savedCredentials();all[p.id]={values,verifiedAt:result.checkedAt};writeSavedCredentials(all);
   recordConnectionStatus(p.id,{state:'connected',detail:'Saved after live call',model:result.model,checkedAt:result.checkedAt});
  }
  return Response.json({connections:view(),verified:true,result},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return respondError(e);}
}
