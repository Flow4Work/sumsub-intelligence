import 'server-only';
import {mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseEnv} from 'node:util';
import {randomUUID} from 'node:crypto';
import type {ConnectionState} from './integration-catalog';

// ─────────────────────────────────────────────────────────────────────────────
// Common AI connection module (server only).
//   Primary : GLM        — z.ai coding endpoint, model ids confirmed in LOCAL 3400:
//                          glm-5.3-flash (default), glm-5.3, glm-5.4
//   Fallback: B.AI       — OpenAI compatible https://api.b.ai/v1, model discovered by
//                          GET /v1/models (deepseek-v4-flash is NOT offered; deepseek-v4.1-flash is)
// Used by: Leo Agent chat (/api/growth-agent-chat), Leo review (/api/leo-review),
// Creator Scout Agent Judgement (/api/creator-judgement) and Settings (/api/integrations).
// Keys never leave the server: callers only receive provider/model names and status.
// ─────────────────────────────────────────────────────────────────────────────

export type ChatMessage={role:'system'|'user'|'assistant';content:string};
export type AiProviderId='glm'|'bai';
export type AiProviderName='GLM'|'B.AI';
export type AiAttempt={provider:AiProviderName;model:string;ok:boolean;httpStatus?:number;code?:string;error?:string;ms:number};
export type AiChatOptions={messages:ChatMessage[];maxTokens?:number;temperature?:number;json?:boolean;timeoutMs?:number;primaryTimeoutMs?:number;fallbackTimeoutMs?:number;signal?:AbortSignal;onAttempt?:(attempt:AiAttempt)=>void;/** return false to reject a response and fall through to the next provider */validate?:(content:string)=>boolean};
export type AiChatResult={content:string;provider:AiProviderName;model:string;fallback:boolean;attempts:AiAttempt[]};
export type ProbeResult={state:ConnectionState;httpStatus?:number;code?:string;detail?:string;model?:string;checkedAt:string;latencyMs?:number};

export const GLM_MODEL_IDS=['glm-5.3-flash','glm-5.3','glm-5.4'] as const;
const GLM_CODING='https://api.z.ai/api/coding/paas/v4';
const GLM_STANDARD='https://api.z.ai/api/paas/v4';
const GLM_DEFAULT_MODEL='glm-5.3-flash';
const BAI_BASE='https://api.b.ai/v1';
const BAI_DEFAULT_MODEL='deepseek-v4.1-flash';

// Sibling project env files are only consulted in local development. Public deployments
// (Vercel) use the deployment's own environment variables and saved credentials.
const DEV_ENV_FILES=['../ai-instagram-agent/.env.local','../reworkio-intelligence/research/.env','../reworkio-intelligence/ai-engine/.env','../core-makers/.env.local','../ai-instagram-agent-blue-latest/.env.local','.env.local','.env.development.local'];

type SavedCredential={values:Record<string,string>;verifiedAt?:string};
type SavedFile=Record<string,SavedCredential>;
export type StatusRecord={state:ConnectionState;detail?:string;httpStatus?:number;code?:string;model?:string;latencyMs?:number;checkedAt:string};
type StatusFile=Record<string,StatusRecord>;

const credentialsFile=()=>resolve('data/integration-credentials.json');
const statusFile=()=>resolve('data/integration-status.json');
function readJson<T>(file:string,fallback:T):T{try{return JSON.parse(readFileSync(file,'utf8')) as T}catch{return fallback}}
function writeJson(file:string,value:unknown){try{mkdirSync(resolve('data'),{recursive:true});const tmp=file+'.'+randomUUID()+'.tmp';writeFileSync(tmp,JSON.stringify(value),{mode:0o600});renameSync(tmp,file);}catch{/* read-only deployment filesystems: status logging is best-effort */}}
export const savedCredentials=():SavedFile=>readJson(credentialsFile(),{});
export function writeSavedCredentials(next:SavedFile){writeJson(credentialsFile(),next);}
export const readConnectionStatus=():StatusFile=>readJson(statusFile(),{});
export function recordConnectionStatus(id:string,record:StatusRecord){const all=readConnectionStatus();all[id]=record;writeJson(statusFile(),all);}

export function loadServerEnv():Record<string,string|undefined>{
 const env:Record<string,string|undefined>={};
 if(process.env.NODE_ENV==='development'&&!process.env.VERCEL){
  for(const file of DEV_ENV_FILES){try{Object.assign(env,parseEnv(readFileSync(resolve(file),'utf8')));}catch{/* optional sibling env */}}
 }
 Object.assign(env,process.env);
 const saved=savedCredentials();
 for(const item of Object.values(saved)) for(const [key,value] of Object.entries(item?.values||{})) if(value) env[key]=value;
 return env;
}

type ProviderConfig={id:AiProviderId;name:AiProviderName;key:string;baseUrl:string;model:string;chatUrl:string;modelsUrl?:string};
export function glmConfig(env:Record<string,string|undefined>=loadServerEnv()):ProviderConfig{
 const key=(env.ZAI_API_KEY||env.GLM_API_KEY||env.ZHIPU_API_KEY||'').trim();
 const baseUrl=(env.ZAI_BASE_URL||env.GLM_BASE_URL||(env.ZAI_API_MODE==='standard'?GLM_STANDARD:GLM_CODING)).replace(/\/+$/,'');
 const model=(env.GLM_MODEL||GLM_DEFAULT_MODEL).trim();
 return {id:'glm',name:'GLM',key,baseUrl,model,chatUrl:baseUrl+'/chat/completions'};
}
export function baiConfig(env:Record<string,string|undefined>=loadServerEnv()):ProviderConfig{
 const key=(env.BAI_API_KEY||'').trim();
 const baseUrl=(env.BAI_BASE_URL||BAI_BASE).replace(/\/+$/,'');
 const model=(env.BAI_MODEL||BAI_DEFAULT_MODEL).trim();
 return {id:'bai',name:'B.AI',key,baseUrl,model,chatUrl:baseUrl+'/chat/completions',modelsUrl:baseUrl+'/models'};
}
export function providerModel(id:AiProviderId):string{return id==='glm'?glmConfig().model:baiConfig().model;}

class ProviderError extends Error{constructor(public httpStatus:number,public code?:string,message?:string){super(message||('HTTP '+httpStatus));}}
function errorFromBody(status:number,body:string){
 try{const j=JSON.parse(body);const e=j?.error;const code=typeof e?.code==='string'?e.code:typeof e?.code==='number'?String(e.code):undefined;return new ProviderError(status,code,typeof e?.message==='string'?e.message:undefined);}catch{return new ProviderError(status);}
}
export function classifyFailure(httpStatus?:number,code?:string,message?:string):{state:ConnectionState;detail:string}{
 const text=(message||'').toLowerCase();const c=(code||'').toLowerCase();
 if(httpStatus===401||httpStatus===403) return {state:'invalid_credentials',detail:message||'HTTP '+httpStatus};
 if(c==='1113'||(httpStatus===429&&/balance|resource package|insufficient|billing|quota/.test(text))) return {state:'quota',detail:message||'Quota or billing limit reached'};
 if(httpStatus===429||c==='1308'||c==='1305'||/usage limit|rate limit|too many|overload/.test(text)) return {state:'rate_limited',detail:message||'Rate limited'};
 if(httpStatus===undefined) return {state:'unreachable',detail:message||'Network error'};
 return {state:'error',detail:message||('HTTP '+httpStatus)};
}

function glmPayload(model:string,messages:ChatMessage[],opts:{maxTokens?:number;temperature?:number;json?:boolean},thinking:'off'|'low'){
 return {model,messages,max_tokens:opts.maxTokens??300,temperature:opts.temperature??0.3,...(opts.json?{response_format:{type:'json_object'}}:{}),...(thinking==='off'?{thinking:{type:'disabled'}}:{thinking:{type:'enabled'},reasoning_effort:'low'})};
}
async function callProvider(cfg:ProviderConfig,messages:ChatMessage[],opts:Omit<AiChatOptions,'messages'>,timeoutMs:number,signal?:AbortSignal):Promise<string>{
 const timeout=AbortSignal.timeout(Math.max(1000,Math.min(timeoutMs,110000)));
 const combined=signal?AbortSignal.any([signal,timeout]):timeout;
 const send=async(body:unknown)=>{const r=await fetch(cfg.chatUrl,{method:'POST',headers:{Authorization:'Bearer '+cfg.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:combined,cache:'no-store'});if(r.status===400){
   const text=await r.text().catch(()=>'');throw errorFromBody(400,text);
  }return r;};
 const read=async(r:Response):Promise<string>=>{
  if(!r.ok){const text=await r.text().catch(()=>'');throw errorFromBody(r.status,text);}
  const j=await r.json().catch(()=>null) as {choices?:{message?:{content?:unknown}}[]}|null;
  const raw=j?.choices?.[0]?.message?.content;
  const content=Array.isArray(raw)?raw.map((p:{text?:string})=>p?.text||'').join('\n'):typeof raw==='string'?raw:'';
  if(!content.trim()) throw new ProviderError(502,'emptyResponse','Empty model response');
  return content.trim();
 };
 if(cfg.id==='glm'){
  // glm-5.3 / 5.4 / 5.3-flash always reason on the standard endpoint (error 1210 when disabling thinking).
  let r=await send(glmPayload(cfg.model,messages,opts,'off')).catch((error:unknown)=>{
   if(error instanceof ProviderError&&/1210|thinking/i.test((error.code||'')+' '+(error.message||''))) return null as unknown as Response;
   throw error;
  });
  if(r===null) r=await send(glmPayload(cfg.model,messages,{...opts,maxTokens:Math.max(opts.maxTokens??300,2048)},'low'));
  return read(r);
 }
 // B.AI DeepSeek returns reasoning_content as well; thinking:{type:'disabled'} keeps the visible answer complete and fast.
 return read(await send({model:cfg.model,messages,max_tokens:Math.max(opts.maxTokens??300,1000),temperature:opts.temperature??0.3,thinking:{type:'disabled'},...(opts.json?{response_format:{type:'json_object'}}:{})}));
}

export class AiUnavailableError extends Error{constructor(public attempts:AiAttempt[]){super('aiUnavailable');}}

/** GLM primary → B.AI DeepSeek fallback. Records the real outcome of every call for Settings. */
export async function chatCompletion(opts:AiChatOptions):Promise<AiChatResult>{
 const env=loadServerEnv();
 const attempts:AiAttempt[]=[];
 const deadline=Date.now()+Math.max(2000,Math.min(opts.timeoutMs??28000,120000));
 for(const id of ['glm','bai'] as AiProviderId[]){
  const cfg=id==='glm'?glmConfig(env):baiConfig(env);
  if(!cfg.key) continue;
  const remaining=deadline-Date.now();
  if(remaining<=500) break;
  const budget=Math.min(id==='glm'?(opts.primaryTimeoutMs??12000):(opts.fallbackTimeoutMs??20000),remaining);
  const started=Date.now();
  try{
   const content=await callProvider(cfg,opts.messages,opts,budget,opts.signal);
   if(opts.validate&&!opts.validate(content)) throw new ProviderError(422,'invalidResponse','Response failed validation');
   const attempt:AiAttempt={provider:cfg.name,model:cfg.model,ok:true,httpStatus:200,ms:Date.now()-started};
   attempts.push(attempt);opts.onAttempt?.(attempt);
   recordConnectionStatus(id,{state:'connected',detail:'Live call succeeded',httpStatus:200,model:cfg.model,latencyMs:attempt.ms,checkedAt:new Date().toISOString()});
   return {content,provider:cfg.name,model:cfg.model,fallback:id!=='glm',attempts};
  }catch(error:unknown){
   const failure=error instanceof ProviderError?error:new ProviderError(0,undefined,(error as Error).message);
   const attempt:AiAttempt={provider:cfg.name,model:cfg.model,ok:false,httpStatus:failure.httpStatus||undefined,code:failure.code,error:failure.message,ms:Date.now()-started};
   attempts.push(attempt);opts.onAttempt?.(attempt);
   const cls=failure.httpStatus===0?{state:'unreachable' as ConnectionState,detail:failure.message}:classifyFailure(failure.httpStatus,failure.code,failure.message);
   recordConnectionStatus(id,{state:cls.state,detail:cls.detail,httpStatus:failure.httpStatus||undefined,code:failure.code,model:cfg.model,latencyMs:attempt.ms,checkedAt:new Date().toISOString()});
   if(opts.signal?.aborted) break;
  }
 }
 throw new AiUnavailableError(attempts);
}

/** Real provider call used by Settings "Test connection" and "Verify connections". */
export async function probeAiProvider(id:AiProviderId,keyOverride?:string):Promise<ProbeResult>{
 const env=loadServerEnv();
 const cfg=id==='glm'?glmConfig(env):baiConfig(env);
 if(keyOverride) cfg.key=keyOverride;
 const checkedAt=()=>new Date().toISOString();
 if(!cfg.key){const result:ProbeResult={state:'not_connected',detail:'API key missing',model:cfg.model,checkedAt:checkedAt()};recordConnectionStatus(id,{state:result.state,detail:result.detail,model:result.model,checkedAt:result.checkedAt});return result;}
 const started=Date.now();
 try{
  if(id==='bai'&&cfg.modelsUrl){
   // GET /v1/models decides which DeepSeek model this key can actually call.
   const list=await fetch(cfg.modelsUrl,{headers:{Authorization:'Bearer '+cfg.key,Accept:'application/json'},signal:AbortSignal.timeout(15000),cache:'no-store'});
   if(!list.ok){const text=await list.text().catch(()=>'');throw errorFromBody(list.status,text);}
   const catalog=await list.json().catch(()=>null) as {data?:{id?:string}[]}|null;
   const ids=(catalog?.data||[]).map(x=>x?.id).filter((x):x is string=>typeof x==='string');
   if(!ids.length) throw new ProviderError(502,'emptyCatalog','Empty model catalog');
   if(!ids.includes(cfg.model)){const pick=ids.find(x=>/^deepseek-.*flash/i.test(x));if(!pick) throw new ProviderError(502,'modelUnavailable','No DeepSeek flash model in catalog');cfg.model=pick;}
  }
  await callProvider(cfg,[{role:'user',content:'Reply only OK.'}],{maxTokens:id==='glm'?512:32,temperature:0},20000);
  const latencyMs=Date.now()-started;
  const result:ProbeResult={state:'connected',httpStatus:200,model:cfg.model,detail:'Live call succeeded',latencyMs,checkedAt:checkedAt()};
  recordConnectionStatus(id,{state:'connected',detail:result.detail,httpStatus:200,model:cfg.model,latencyMs,checkedAt:result.checkedAt});
  return result;
 }catch(error:unknown){
  const failure=error instanceof ProviderError?error:new ProviderError(0,undefined,(error as Error).message);
  const cls=failure.httpStatus===0?{state:'unreachable' as ConnectionState,detail:failure.message}:classifyFailure(failure.httpStatus,failure.code,failure.message);
  const latencyMs=Date.now()-started;
  const result:ProbeResult={state:cls.state,httpStatus:failure.httpStatus||undefined,code:failure.code,detail:cls.detail,model:cfg.model,latencyMs,checkedAt:checkedAt()};
  recordConnectionStatus(id,{state:result.state,detail:result.detail,httpStatus:result.httpStatus,code:result.code,model:cfg.model,latencyMs,checkedAt:result.checkedAt});
  return result;
 }
}

// ── Rate limiting for AI routes (public deployments are protected server-side) ──
const buckets=new Map<string,number[]>();
export function consumeAiBudget(bucket:string,limit:number,windowMs:number):{ok:boolean;retryAfterSec:number}{
 const now=Date.now();const hits=(buckets.get(bucket)||[]).filter(t=>t>now-windowMs);
 if(hits.length>=limit){buckets.set(bucket,hits);return {ok:false,retryAfterSec:Math.max(1,Math.ceil((hits[0]+windowMs-now)/1000))};}
 hits.push(now);buckets.set(bucket,hits);
 if(buckets.size>500) for(const [k,v] of buckets) if(!v.some(t=>t>now-windowMs)) buckets.delete(k);
 return {ok:true,retryAfterSec:0};
}
export function aiBudget(actorId:string,scope:string){
 const publicDeployment=!!process.env.VERCEL||process.env.PLAUD_PUBLIC_DEMO==='1';
 const windowMs=publicDeployment?10*60*1000:5*60*1000;
 const limit=publicDeployment?12:60;
 return consumeAiBudget(scope+':'+actorId,limit,windowMs);
}
