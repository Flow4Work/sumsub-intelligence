'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {ChevronDown,ExternalLink,RefreshCw,Search,Globe2,Video,BrainCircuit,KeyRound,Check,AlertCircle,ShieldCheck,Bot,Compass,Layers,Flame,FileText,Megaphone} from 'lucide-react';
import {integrationGroups,stateLabels,type ConnectionInfo,type Provider} from '@/lib/integration-catalog';
import {integrationProfile,visibleProviders} from '@/lib/integration-profile';
import {useApp} from './context';
import {Button,Status} from './ui';

function iconFor(id:Provider['id']):ReactNode{
 switch(id){
  case 'glm':return <BrainCircuit size={19}/>;
  case 'bai':return <Bot size={19}/>;
  case 'serper':return <Search size={19}/>;
  case 'tavily':return <Compass size={19}/>;
  case 'exa':return <Layers size={19}/>;
  case 'firecrawl':return <Flame size={19}/>;
  case 'jina':return <FileText size={19}/>;
  case 'youtube':return <Video size={19}/>;
  case 'naver':return <img src="/brand/naver.ico" alt="NAVER"/>;
  case 'ads':return <Megaphone size={19}/>;
  default:return <Globe2 size={19}/>;
 }
}

export function Integrations(){
 const {lang,data,mutate,toast}=useApp();const ko=lang==='ko',owner=data.actor.role==='Owner';const tr=(a:string,b:string)=>ko?b:a;
 const visible=visibleProviders(integrationProfile);
 const groups=integrationGroups.map(g=>({...g,items:visible.filter(p=>p.group===g.id)})).filter(g=>g.items.length>0);
 const [info,setInfo]=useState<ConnectionInfo[]>([]),[opened,setOpened]=useState(''),[values,setValues]=useState<Record<string,string>>({}),[busy,setBusy]=useState(''),[message,setMessage]=useState<{id:string;ok:boolean;text:string}|null>(null);
 useEffect(()=>{if(!owner)return;let active=true;fetch('/api/integrations',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(j=>{if(active&&Array.isArray(j.connections))setInfo(j.connections);}).catch(()=>{if(active)setMessage({id:'global',ok:false,text:tr('Unable to load connection settings.','연결 설정을 불러오지 못했습니다.')});});return()=>{active=false};},[owner,ko]);
 const errorText=(code:string,detail?:string)=>{const errors:Record<string,string>={
  missingCredentials:tr('Enter all required credentials.','필수 인증 정보를 입력하세요.'),
  invalidCredentials:tr('Invalid credentials or insufficient permissions.','인증 정보 또는 API 권한을 확인하세요.'),
  quotaExceeded:tr('Quota or billing limit reached.','API 사용량 또는 결제 한도에 도달했습니다.'),
  rateLimited:tr('Provider rate limit reached. Try again later.','제공사 호출 한도에 도달했습니다. 잠시 후 다시 시도하세요.'),
  connectionFailed:tr('Provider unreachable. Try again.','API에 접속하지 못했습니다. 다시 시도하세요.'),
 };const base=errors[code]||tr('Connection failed: ','연결 실패: ')+code;return detail?base+' ('+detail+')':base;};
 const post=async(body:Record<string,unknown>)=>{const r=await fetch('/api/integrations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(Array.isArray(j.connections))setInfo(j.connections);return {ok:r.ok,j};};
 const run=async(id:string,action:'test'|'save')=>{setBusy(id);setMessage(null);try{const {ok,j}=await post({id,action,values});if(!ok){setMessage({id,ok:false,text:errorText(j.error||'connectionFailed',j.detail)});return;}setMessage({id,ok:true,text:action==='save'?tr('Connected and saved.','연결 확인 및 저장 완료'):tr('Connection verified.','연결 테스트 성공')});if(action==='save')setValues({});}catch(e){setMessage({id,ok:false,text:tr('Connection failed: ','연결 실패: ')+(e as Error).message});}finally{setBusy('');}};
 const verifyAll=async()=>{setBusy('verify');setMessage(null);try{const {ok,j}=await post({action:'probe'});if(!ok){setMessage({id:'global',ok:false,text:errorText(j.error||'connectionFailed')});return;}const results:{id:string;state:string}[]=Array.isArray(j.results)?j.results:[];const connected=results.filter(r=>r.state==='connected').length;setMessage({id:'global',ok:connected>0,text:tr(`Live check: ${connected} of ${results.length} integrations connected.`,`실제 호출 확인: ${results.length}개 중 ${connected}개 연결됨.`)});}catch(e){setMessage({id:'global',ok:false,text:tr('Connection failed: ','연결 실패: ')+(e as Error).message});}finally{setBusy('');}};
 const sync=async()=>{setBusy('sync');try{await mutate({action:'researchSync'});toast(tr('Data refreshed','데이터 갱신 완료'));}catch(e){toast((e as Error).message==='researchCooldown'?tr('Retry in five minutes.','5분 후 다시 시도하세요.'):tr('Refresh failed','갱신 실패'));}finally{setBusy('');}};
 const stateOf=(id:string)=>info.find(x=>x.id===id);
 return <div className="integration-settings">
  <div className="integration-toolbar"><div><h2>{tr('Data connections','데이터 연동')}</h2><span>{tr('Manage API access and verify credentials.','API 연결 및 인증 정보 관리')}</span></div>{owner&&<div className="inline-actions"><Button icon={ShieldCheck} disabled={!!busy} onClick={verifyAll}>{busy==='verify'?tr('Checking…','확인 중…'):tr('Verify connections','연결 확인')}</Button><Button icon={RefreshCw} disabled={!!busy} onClick={sync}>{busy==='sync'?tr('Refreshing…','갱신 중…'):tr('Refresh data','데이터 갱신')}</Button></div>}</div>
  {message?.id==='global'&&<p role={message.ok?'status':'alert'} className={message.ok?'integration-ok':'error'}>{message.text}</p>}
  {groups.map(g=><section className="integration-group" key={g.id}><h3>{tr(g.en,g.ko)}</h3><div className="integration-panel">
   {g.items.map(p=>{const i=stateOf(p.id),state=i?.state||'not_connected',active=opened===p.id;return <div key={p.id} className="integration-entry">
    <div className="integration-line">
     <span className="integration-symbol">{iconFor(p.id)}</span>
     <div className="integration-copy">
      <strong>{tr(p.name,p.ko)}{p.role&&<span className="integration-role">{p.role==='primary'?tr('Primary','기본'):tr('Fallback','대체')}</span>}</strong>
      <span>{tr(p.en,p.description)}{p.group==='ai'&&i?.model?' · '+i.model:''}</span>
      {i?.detail&&state!=='connected'&&state!=='not_connected'&&<span>{i.detail}</span>}
     </div>
     <Status lang={lang} value={stateLabels[state][0]}/>
     {owner&&<Button variant="secondary" disabled={!!busy} aria-expanded={active} onClick={()=>{setOpened(active?'':p.id);setValues({});setMessage(null);}}>{active?tr('Close','닫기'):i?.configured?tr('Manage','관리'):tr('Connect','연결')}<ChevronDown size={14} className={active?'integration-rotate':''}/></Button>}
    </div>
    {active&&<div className="integration-editor">
     <div className="integration-editor-head"><span><KeyRound size={15}/> {i?.configured?tr('Existing credentials available. Leave blank to reuse.','기존 인증 정보 사용 가능. 변경하지 않으려면 비워두세요.'):tr('Enter provider credentials.','API 인증 정보를 입력하세요.')}</span><a href={p.url} target="_blank" rel="noreferrer">{tr('Get API key','API 발급')} <ExternalLink size={13}/></a></div>
     <div className="integration-fields">{p.keys.map((key,index)=><label key={key}>{p.labels[index]}<input type="password" autoComplete="new-password" spellCheck={false} value={values[key]||''} placeholder={i?.configured?tr('Saved / existing','기존 정보 유지'):p.labels[index]} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/></label>)}</div>
     <div className="integration-editor-actions">{message?.id===p.id&&<span role="status" className={message.ok?'integration-ok':'error'}>{message.ok?<Check size={15}/>:<AlertCircle size={15}/>} {message.text}</span>}<div className="inline-actions"><Button disabled={!!busy} onClick={()=>run(p.id,'test')}>{tr('Test connection','연결 테스트')}</Button><Button variant="primary" disabled={!!busy} onClick={()=>run(p.id,'save')}>{busy===p.id?tr('Verifying…','검증 중…'):tr('Connect & save','연결 및 저장')}</Button></div></div>
     {i?.detail&&<details className="integration-details"><summary>{tr('Last check','최근 확인 결과')}</summary><p>{i.detail}</p></details>}
    </div>}
   </div>;})}
  </div></section>)}
 </div>;
}
