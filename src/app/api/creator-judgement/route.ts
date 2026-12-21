import {requireActor} from '@/lib/session';
import {checkOrigin,getWorkspace,respondError,WorkspaceError} from '@/lib/store';
import {aiBudget,AiUnavailableError,chatCompletion} from '@/lib/ai-connections';
import {evaluate,linkedCreatorVideos} from '@/lib/kol-evaluation';
export const dynamic='force-dynamic';export const runtime='nodejs';

// Creator Scout — Agent Judgement AI note.
// The score itself is always computed by the fixed public-data rubric (kol-evaluation / ai-perks-kol);
// this route only asks the shared AI connection module (GLM primary → B.AI fallback) for a short
// evidence-grounded note and never changes the score.
type Judgement={en:string;ko:string};
const clean=(v:unknown)=>typeof v==='string'?v.trim().slice(0,420):'';

export async function POST(request:Request){try{
 checkOrigin(request);const actor=await requireActor();if(!['Owner','Editor','Reviewer'].includes(actor.role))throw new WorkspaceError('forbidden',403);
 const budget=aiBudget(actor.id,'creator-judgement');
 if(!budget.ok)return Response.json({error:'rateLimited'},{status:429,headers:{'Retry-After':String(budget.retryAfterSec),'Cache-Control':'private, no-store'}});
 const body=await request.json().catch(()=>({})) as {id?:unknown;lang?:unknown};
 if(typeof body.id!=='string')throw new WorkspaceError('invalidInput',400);
 const records=getWorkspace(actor).records;
 const e=records.find(r=>r.kind==='creator'&&r.id===body.id);
 if(!e)throw new WorkspaceError('notFound',404);
 const videos=records.filter(v=>v.kind==='video'&&v.parent===e.id);
 const linked=linkedCreatorVideos(e,records);
 const a=evaluate(e,videos,Date.now(),linked);
 const breakdown='breakdown' in a&&a.breakdown?a.breakdown:null;
 if(a.score===null||!breakdown)throw new WorkspaceError('notScored',422);
 const recent=[...new Map([...videos,...linked].filter(v=>v.fields?.name).map(v=>[v.fields.sourceId||v.fields.url,v])).values()]
  .sort((x,y)=>Date.parse(y.fields.published||'')-Date.parse(x.fields.published||''))
  .slice(0,6)
  .map(v=>({title:String(v.fields.name).slice(0,140),published:String(v.fields.published||'').slice(0,10),views:v.fields.views?Number(v.fields.views)||null:null}));
 const payload={
  creator:{name:e.fields.name,handle:e.fields.channelHandle||'',platform:e.fields.platform,market:e.fields.market||'',subscribers:e.fields.subscribers||null,category:a.categoryEn,note:a.reasonEn},
  rubric:{score:a.score,coverage:a.coverage,parts:breakdown.map(b=>({criterion:b.en,earned:b.earned,max:b.max,basis:b.detailEn}))},
  recentUploads:recent,
 };
 const language=body.lang==='ko'?'Korean':'English';
 const prompt='You write the short "Agent Judgement" note shown on a creator profile in the Sumsub Creator Scout. The numeric score is produced by a fixed public-data rubric and must NOT be changed, recomputed or contradicted. Explain in at most two short sentences what the evidence says and give ONE practical next step for outreach. Use only the supplied data; if a value is missing, say it is missing rather than guessing. Reply in '+language+' inside JSON only: {"en":"...","ko":"..."}. Both values are required, max 260 characters each. Data: '+JSON.stringify(payload);
 let accepted:Judgement|undefined;
 try{
  const result=await chatCompletion({
   messages:[{role:'user',content:prompt}],maxTokens:400,temperature:0.3,json:true,timeoutMs:24000,primaryTimeoutMs:10000,fallbackTimeoutMs:12000,
   validate:content=>{try{const j=JSON.parse(content) as Record<string,unknown>;const en=clean(j.en),ko=clean(j.ko);if(!en||!ko)return false;accepted={en,ko};return true;}catch{return false;}},
  });
  if(!accepted)throw new WorkspaceError('judgementUnavailable',502);
  return Response.json({...accepted,model:result.provider+' / '+result.model,fallback:result.fallback,score:a.score},{headers:{'Cache-Control':'private, no-store'}});
 }catch(error){if(error instanceof AiUnavailableError)throw new WorkspaceError('judgementUnavailable',502);throw error;}
}catch(e){return respondError(e);}}
