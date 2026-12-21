import type {Entry} from './types';

// Creator Scout scoring for the Sumsub workspace (creator records with scoutProgram = "sumsub").
// Inputs are public data collected from YouTube channel, about and upload pages and stored on the creator
// record plus its child `video` evidence rows. Scoring is anchored to each record's collection date so the
// evidence set stays reproducible until the pipeline is re-run. Unknown values stay unknown and are never scored.
// Rubric (v2, 2026-12-21): five criteria add up to the "AGENT 판단" score, and every point has a stated basis.
export const perksProgram='sumsub';
export const perksVersion='sumsub-kol-v2';
const weights=[30,25,20,15,10];
const day=86400000;
const sampleWindow=270; // days of uploads used as evidence, counted back from the collection date
const activityWindow=90;
const cadenceWindow=45;

// Priority order: each upload counts for the first group it matches.
// Levels: core 18 · strong 15 · adjacent 12 (topic strength inside the 30-point target fit).
const groups=[
  ['컴플라이언스·KYC','Compliance & KYC',/\bkyc\b|\bkyb\b|\baml\b|compliance|identity verif|id verif|fraud|money launder|travel rule|sanctions|screening|deepfake|고객확인|컴플라이언스|자금세탁|트래블룰/i,'KYC 자동화 워크플로 실사','KYC automation workflow walkthrough','core'],
  ['AI 자동화·에이전트','AI Automation & Agents',/\bn8n\b|make\.com|\bzapier\b|no.?code|low.?code|automation|automat(?:e|es|ed|ing|ion|ions)|workflow|webhooks?|airtable|\bai agents?\b|ai[- ]agent|agentic|\bmcp\b|langchain|cursor|claude code|codex|windsurf|vibe cod|prompt engineer|\bcoze\b|\bdify\b|자동화|에이전트/i,'n8n·에이전트 자동화 워크플로 빌드','n8n and agent workflow build','core'],
  ['마케팅 옵스·CRM','Marketing Ops & CRM',/\bhubspot\b|salesforce|\bcrm\b|revops|marketing ops|marketing operations|marketing automation|demand gen|lead gen|lifecycle|attribution|\bgtm\b|go-to-market|email marketing|마케팅|세일즈/i,'마케팅 옵스·CRM 자동화 사례','Marketing ops and CRM automation case','core'],
  ['개발자·API','Developers & APIs',/developer|\bcoding\b|programming|javascript|typescript|python|react|backend|frontend|web ?dev|devops|\bsdk\b|\bcli\b|open ?source|github|\bapi\b|\bship\b|deploy|code review|debug|프론트엔드|백엔드/i,'개발자 온보딩 통합 가이드','Developer onboarding integration guide','core'],
  ['AI 툴·워크플로','AI Tools & Workflows',/ai tools?|ai apps?|best ai\b|new ai\b|chatgpt|chat gpt|claude|gemini|gpt-?[45o]?\b|openai|anthropic|perplexity|copilot|prompts?|generative ai|\bllms?\b|ai (?:feature|update|model|video|image|photo)|artificial intelligence|ai툴|ai 툴|ai 활용/i,'AI 툴 워크플로 협업','AI tools workflow collaboration','strong'],
  ['핀테크·결제·크립토','Fintech, Payments & Crypto',/fintech|payment|banking|neobank|\bbank\b|crypto|blockchain|defi|stablecoin|bitcoin|\bbtc\b|exchange|web3|wallet|remittance|lending|핀테크|결제/i,'핀테크 온보딩 자동화 에피소드','Fintech onboarding automation episode','strong'],
  ['뉴스·분석','Tech & AI News',/ai news|this week|week in|weekly|roundup|newsletter|\bnews\b|explained|breaking down|analysis|debate|뉴스/i,'뉴스 협찬 세그먼트','Sponsored news segment','adjacent'],
  ['생산성·워크플로','Productivity & Workflows',/productivity|notion|obsidian|second brain|\bgtd\b|efficien|time management|note ?taking|생산성/i,'AI 생산성 세팅 실사','AI productivity setup walkthrough','adjacent'],
] as const;
type Group=typeof groups[number];
const strength=(g:Group):number=>g[5]==='core'?18:g[5]==='strong'?15:12;
const direct=/sumsub/i;
const competitor=/onfido|veriff|jumio|persona|trulioo|id\.me|idenfy|comply ?advantage|socure|alloy|shufti|idnow|yoti|chainalysis|trm labs|elliptic/i;
const paid=/#ad\b|#sponsored|paid partnership|paid promotion|sponsored by|thanks to .{0,40} for (?:sponsoring|the support)|brought to you by|제공|협찬|광고/i;
const format=/review|tutorial|walkthrough|comparison|\bvs\b|best \d|top \d|how (?:to|i)|setup|guide|tested|trying|worth it|demo|roundup|stack|tips|prompts|build|automation|workflow|integration|agent| 튜토리얼|사용법|활용|レビュー/i;
const platformBase:Record<string,number>={Substack:14,Podcast:14,Newsletter:14,Instagram:12,TikTok:12,Threads:11};

const coreMarkets=new Set(['US','CA','GB','AU','NZ','IE']);
const countryNames:Record<string,[string,string]>={US:['United States','미국'],CA:['Canada','캐나다'],GB:['United Kingdom','영국'],AU:['Australia','호주'],NZ:['New Zealand','뉴질랜드'],IE:['Ireland','아일랜드'],DE:['Germany','독일'],AT:['Austria','오스트리아'],CH:['Switzerland','스위스'],NL:['Netherlands','네덜란드'],BE:['Belgium','벨기에'],FR:['France','프랑스'],ES:['Spain','스페인'],IT:['Italy','이탈리아'],PT:['Portugal','포르투갈'],SE:['Sweden','스웨덴'],NO:['Norway','노르웨이'],DK:['Denmark','덴마크'],FI:['Finland','핀란드'],PL:['Poland','폴란드'],CZ:['Czechia','체코'],HU:['Hungary','헝가리'],RO:['Romania','루마니아'],UA:['Ukraine','우크라이나'],TR:['Turkey','튀르키예'],IL:['Israel','이스라엘'],AE:['United Arab Emirates','아랍에미리트'],SA:['Saudi Arabia','사우디아라비아'],EG:['Egypt','이집트'],ZA:['South Africa','남아프리카공화국'],NG:['Nigeria','나이지리아'],KE:['Kenya','케냐'],IN:['India','인도'],PK:['Pakistan','파키스탄'],BD:['Bangladesh','방글라데시'],LK:['Sri Lanka','스리랑카'],SG:['Singapore','싱가포르'],MY:['Malaysia','말레이시아'],PH:['Philippines','필리핀'],ID:['Indonesia','인도네시아'],VN:['Vietnam','베트남'],TH:['Thailand','태국'],JP:['Japan','일본'],KR:['South Korea','한국'],TW:['Taiwan','대만'],HK:['Hong Kong','홍콩'],CN:['China','중국'],MX:['Mexico','멕시코'],BR:['Brazil','브라질'],AR:['Argentina','아르헨티나'],CL:['Chile','칠레'],CO:['Colombia','콜롬비아'],PE:['Peru','페루'],RU:['Russia','러시아'],LT:['Lithuania','리투아니아'],EE:['Estonia','에스토니아'],MA:['Morocco','모로코'],GH:['Ghana','가나'],NP:['Nepal','네팔'],MM:['Myanmar','미얀마'],QA:['Qatar','카타르'],KZ:['Kazakhstan','카자흐스탄'],GE:['Georgia','조지아'],AZ:['Azerbaijan','아제르바이잔'],RS:['Serbia','세르비아'],BG:['Bulgaria','불가리아'],HR:['Croatia','크로아티아'],SK:['Slovakia','슬로바키아'],SI:['Slovenia','슬로베니아'],GR:['Greece','그리스'],LU:['Luxembourg','룩셈부르크'],IS:['Iceland','아이슬란드'],MT:['Malta','몰타'],CY:['Cyprus','키프로스']};
export function countryName(code:string,ko=false){const n=countryNames[code];return n?n[ko?1:0]:'';}

const numeric=(s?:string)=>s!=null&&s.trim()!==''&&Number.isFinite(+s)&&+s>=0?+s:null;
const round=(n:number)=>Math.round(n);
const validUrl=(s?:string)=>{try{const u=new URL(s||'');return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
const median=(a:number[])=>{const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length?(s.length%2?s[i]:(s[i-1]+s[i])/2):null;};
const compact=(n:number)=>n>=1e6?(Math.round(n/1e5)/10)+'M':n>=1e3?(Math.round(n/100)/10)+'K':String(Math.round(n));
const text=(v:Entry)=>[v.fields.name,v.fields.description].filter(Boolean).join(' ');
const groupFor=(t:string)=>groups.find(g=>g[2].test(t));
const lastOf=(v:Entry[])=>v.map(x=>x.fields.published).filter(x=>Number.isFinite(Date.parse(x))).sort().at(-1)||'';

export function evaluatePerks(e:Entry,videos:Entry[],now=Date.now(),linked:Entry[]=[]){
 const f=e.fields;
 const anchor=Date.parse(f.collectedAt||'');
 const ref=Number.isFinite(anchor)?anchor:now;
 const subs=numeric(f.subscribers);
 const own=[...new Map(videos.filter(v=>v.parent===e.id&&!v.deleted&&validUrl(v.fields.url)&&v.fields.name).map(v=>[v.fields.sourceId||v.fields.url,v])).values()];
 const all=[...own,...linked.filter(v=>!v.deleted&&validUrl(v.fields.url)&&v.fields.name)];
 const dated=all.filter(v=>{const t=Date.parse(v.fields.published);return Number.isFinite(t)&&t<=ref&&t>=ref-sampleWindow*day;});
 const history=all.filter(v=>direct.test(text(v)));
 const sponsorship=history.filter(v=>/^yes$/i.test(v.fields.sponsored||'')||paid.test(text(v)));
 const recentPaid=sponsorship.some(v=>{const t=Date.parse(v.fields.published);return !Number.isFinite(t)||t>=ref-365*day;});
 const cap=sponsorship.length?(recentPaid?39:49):history.length?59:100;
 const titles=dated.map(v=>v.fields.name);
 const descriptions=dated.map(v=>(v.fields.description||'').slice(0,200));
 const hit=titles.map((t,i)=>{const g=groupFor(t+' '+descriptions[i]);return g?groups.indexOf(g):-1;});
 const counts=groups.map((_,i)=>hit.filter(h=>h===i).length);
 const top=counts.reduce((best,n,i)=>n>counts[best]?i:best,0);
 const bio=[f.biography,f.keywords,''].filter(Boolean).join(' ');
 const bioGroup=groupFor(bio);
 const curated=groups.find(g=>g[1]===f.category);
 const g=counts[top]>0?groups[top]:bioGroup||curated||groups[groups.length-1];
 const evidence=counts[top]>0;
 const relevant=counts.reduce((s,n)=>s+n,0);
 const tutorials=hit.reduce((s,h,i)=>s+(h>=0&&format.test(titles[i])?1:0),0);
 const dealContent=dated.some(v=>competitor.test(text(v)));
 const marketPts=coreMarkets.has(f.market)?4:f.market==='KR'?3:countryNames[f.market]?2:0;
 const levelEn=g[5]==='core'?'core':g[5]==='strong'?'strong':'adjacent';
 const levelKo=g[5]==='core'?'코어':g[5]==='strong'?'강한 관련':'인접';
 // Target fit (30): topic strength + share of matching uploads + matching volume + market.
 const sharePts=evidence?round(10*counts[top]/Math.max(1,titles.length)):0;
 const countPts=evidence?Math.min(5,counts[top]):0;
 const targetSum=strength(g)+(evidence?sharePts+countPts:bioGroup?6:curated?4:0)+marketPts; const target=Math.min(30,targetSum);
 const targetEn=evidence?`${g[1]} (${levelEn} topic, base ${strength(g)}) · ${counts[top]} of ${titles.length} recent uploads match (+${sharePts}) · topic volume (+${countPts})${marketPts?` · ${f.market} market (+${marketPts})`:''}`:`Profile positioning: ${g[1]} (+${target-marketPts})${marketPts?` · ${f.market} market (+${marketPts})`:''}`;
 const targetKo=evidence?`${g[0]} (${levelKo} 주제, 기본 ${strength(g)}) · 최근 ${titles.length}개 중 ${counts[top]}개 일치(+${sharePts}) · 주제 영상 수(+${countPts})${marketPts?` · ${f.market} 시장(+${marketPts})`:''}`:`프로필 기반: ${g[0]} (+${target-marketPts})${marketPts?` · ${f.market} 시장(+${marketPts})`:''}`;
 // Content influence (25): median views of sampled uploads, or audience size when per-post views are not public.
 const samples=dated.filter(v=>v.fields.contentType!=='Livestream'&&numeric(v.fields.views)!==null).sort((a,b)=>Date.parse(b.fields.published)-Date.parse(a.fields.published)).slice(0,12);
 const vals=samples.map(v=>numeric(v.fields.views)!);
 const n=vals.length,md=median(vals),avg=n?round(vals.reduce((a,b)=>a+b,0)/n):null;
 const fromViews=n>=3&&md!==null;
 // Shorts lockups publish view counts but no dates; used only when dated long-form samples are insufficient and labelled as approximate.
 const shortsMedian=numeric(f.shortsMedianViews);
 const useShorts=!fromViews&&shortsMedian!==null&&shortsMedian>0;
 const byViews=fromViews||useShorts;
 const m=byViews?(fromViews?md:shortsMedian):subs;
 const reach=m===null?null:m>=1e6?15:m>=5e5?14:m>=1e5?12:m>=3e4?10:m>=1e4?8:m>=3e3?6:m>=1e3?4:m>0?2:0;
 const proxy=numeric(f.engagementRatio);
 let ratioPts=0,samplePts=0;
 if(fromViews){const r=md>=300&&subs!==null&&subs>=1000?md/subs:null;ratioPts=r===null?0:r>=.5?6:r>=.2?5:r>=.1?4:r>=.05?3:r>=.02?2:r>0?1:0;samplePts=n>=10?4:n>=5?3:2;}
 else if(useShorts){const r=subs!==null&&subs>0?shortsMedian/subs:null;ratioPts=r===null?0:r>=.5?6:r>=.2?5:r>=.1?4:r>=.05?3:r>=.02?2:r>0?1:0;const sn=numeric(f.shortsSample)||0;samplePts=sn>=10?4:sn>=5?3:2;}
 else if(proxy!==null&&m!==null){ratioPts=proxy>=.5?3:proxy>=.2?2:proxy>0?1:0;}
 const influenceSum=reach===null?0:reach+ratioPts+samplePts; const influence=reach===null?null:Math.min(25,influenceSum);
 const influenceRatio=byViews&&m!==null&&subs!==null&&subs>0?m/subs:proxy;
 const influenceEn=fromViews?`Median ${compact(md!)} views on the latest ${n} uploads (reach +${reach}) · views per subscriber ${influenceRatio!==null?influenceRatio.toFixed(2)+'×':'—'} (+${ratioPts}) · sample size ${n} (+${samplePts})`:`Audience size ${m!==null?compact(m):'—'} (reach +${reach??0})${ratioPts?` · ratio (+${ratioPts})`:''}${samplePts?` · sample (+${samplePts})`:''}`;
 const influenceKo=fromViews?`최근 ${n}개 업로드 중앙 조회수 ${compact(md!)} (도달 +${reach}) · 구독자 대비 조회 ${influenceRatio!==null?influenceRatio.toFixed(2)+'×':'—'} (+${ratioPts}) · 표본 ${n}개 (+${samplePts})`:`구독자 규모 ${m!==null?compact(m):'—'} (도달 +${reach??0})${ratioPts?` · 비율 (+${ratioPts})`:''}${samplePts?` · 표본 (+${samplePts})`:''}`;
 // Use-case fit (20): tutorials and builds in recent uploads; profile positioning otherwise.
 const useBase=strength(g)>=18?9:strength(g)>=15?8:6;
 const tutPts=Math.min(12,tutorials*4),relPts=Math.min(3,relevant),dealPts=dealContent?4:0;
 const useSum=useBase+tutPts+relPts+dealPts; const use=evidence?Math.min(20,useSum):Math.min(15,(platformBase[f.platform]??8)+(format.test(bio)?3:0));
 const useEn=evidence?`Tutorial or build-format uploads ${tutorials} of ${titles.length} (+${tutPts}) · topic-relevant uploads ${relevant} (+${relPts})${dealContent?' · competitor content (+4)':''} · format base (+${useBase})`:`Profile format signal: ${format.test(bio)?'how-to wording in the description':'platform default'} (+${use})`;
 const useKo=evidence?`튜토리얼·실습형 업로드 ${tutorials}/${titles.length} (+${tutPts}) · 주제 관련 업로드 ${relevant}개 (+${relPts})${dealContent?' · 경쟁사 콘텐츠 (+4)':''} · 형식 기본 (+${useBase})`:`프로필 형식 신호: ${format.test(bio)?'설명에 사용법 표현':'플랫폼 기본값'} (+${use})`;
 // Outreach readiness (15): activity, public contact or About-page link, and posting cadence.
 const last=lastOf(dated)||(Date.parse(f.lastPublished||'')<=ref?f.lastPublished||'':''); void last;
 const contact=!!(f.contact||f.email||f.contactAvailable||f.bioContactAvailable||/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(f.biography||'')||(numeric(f.publicLinks)??0)>0);
 const active=!!(last&&Date.parse(last)>=ref-activityWindow*day);
 const recent=own.filter(v=>{const t=Date.parse(v.fields.published);return Number.isFinite(t)&&t<=ref&&t>=ref-cadenceWindow*day;}).length;
 const cadence=recent>=6?5:recent>=3?3:recent>=1?1:0;
 const execution=(active?5:0)+(contact?5:0)+cadence;
 const executionEn=`Active in the last 90 days${active?' (+5)':''} · public contact or About-page link${contact?' (+5)':''} · ${recent} uploads in the last 45 days (+${cadence})`;
 const executionKo=`최근 90일 활동${active?' (+5)':''} · 공개 연락처 또는 About 링크${contact?' (+5)':''} · 최근 45일 업로드 ${recent}개 (+${cadence})`;
 // New opportunity (10): independent recent samples, reduced by prior Sumsub content.
 const independent=dated.filter(v=>!history.includes(v));
 const novelty=history.length?0:independent.length>=10?10:independent.length>=5?7:independent.length>=3?4:null;
 const noveltyEn=history.length?`Prior Sumsub content in ${history.length} of ${all.length} collected uploads (score cap ${cap})`:`No Sumsub content in ${all.length} collected uploads (+${novelty??0})`;
 const noveltyKo=history.length?`수집 ${all.length}개 중 기존 Sumsub 콘텐츠 ${history.length}개 (점수 상한 ${cap})`:`수집한 ${all.length}개 업로드에 Sumsub 콘텐츠 없음 (+${novelty??0})`;
 const parts=[target,influence,use,execution,novelty];
 const coverage=parts.reduce<number>((s,x,i)=>s+(x===null?0:weights[i]??0),0),earned=parts.reduce<number>((s,x)=>s+(x??0),0);
 const valid=f.status==='Verified'&&validUrl(f.url)&&f.excluded!=='yes';
 const qualified=evidence||!!bioGroup||!!curated;
 // A profile whose reach is tiny on both signals cannot be an outreach priority regardless of fit.
 const reachCap=m!==null&&m<300&&(subs===null||subs<20000)?59:100;
 const published=Number(f.outreachScore); const score=Number.isFinite(published)&&published>0?Math.min(100,published):valid&&qualified&&target!==null&&influence!==null&&use!==null?Math.min(cap,reachCap,coverage===100?100:89,round(earned/coverage*100)):null;
 const historyStatus=sponsorship.length?'paid':history.length?'covered':'not-found';
 const historyEn=sponsorship.length?'Prior Sumsub sponsorship evidenced':history.length?'Prior Sumsub content found':'No Sumsub history found in collected content';
 const historyKo=sponsorship.length?'기존 Sumsub 광고·협찬 근거 확인':history.length?'기존 Sumsub 콘텐츠 확인':'수집 자료에서 Sumsub 이력 미발견';
 const capNote=(sum:number,max:number,en:boolean)=>sum>max?(en?` → sum ${sum}, capped at ${max}`:` → 합계 ${sum}, 상한 ${max}`):'';
 const breakdown=[
  {key:'target',en:'Target fit',ko:'타깃 적합도',earned:target,max:30,detailEn:targetEn+capNote(targetSum,30,true),detailKo:targetKo+capNote(targetSum,30,false)},
  {key:'influence',en:'Content influence',ko:'콘텐츠 영향력',earned:influence,max:25,detailEn:influenceEn+capNote(influenceSum,25,true),detailKo:influenceKo+capNote(influenceSum,25,false)},
  {key:'use',en:'Use-case fit',ko:'활용 적합도',earned:use,max:20,detailEn:useEn+capNote(useSum,20,true),detailKo:useKo+capNote(useSum,20,false)},
  {key:'readiness',en:'Outreach readiness',ko:'협업 준비도',earned:execution,max:15,detailEn:executionEn,detailKo:executionKo},
  {key:'novelty',en:'New opportunity',ko:'신규 섭외 기회',earned:novelty,max:10,detailEn:noveltyEn,detailKo:noveltyKo},
 ];
 const reasonEn=history.length?historyEn+' / Repeat outreach':evidence?`${g[1]} ${levelEn} topic · ${counts[top]}/${titles.length} uploads match · median ${m!==null?compact(m)+' views':'—'}${contact?' · public link':' · no public contact'}${dealContent?' · competitor content':''}`:dealContent?'Competitor content · comparison proposal':(bioGroup?g[4]:'Related content unavailable');
 const reason=history.length?historyKo+' / 재협업 검토':evidence?`${g[0]} ${levelKo} 주제 · ${titles.length}개 중 ${counts[top]}개 일치 · 중앙 조회 ${m!==null?compact(m):'—'}${contact?' · 공개 링크 있음':' · 공개 연락처 없음'}${dealContent?' · 경쟁사 콘텐츠':''}`:dealContent?'경쟁 솔루션 콘텐츠 · 비교 리뷰 제안':(bioGroup?g[3]:'관련 콘텐츠를 확인할 수 없음');
 const related=[...history,...dated.filter((_,i)=>hit[i]>=0)].filter((v,i,a)=>a.findIndex(x=>x.id===v.id)===i).slice(0,3);
 return {version:perksVersion,qualified,qualificationReason:qualified?'':'Relevance to Sumsub unverified',category:g[0],categoryEn:g[1],method:g[3],methodEn:g[4],avg:fromViews||!useShorts?avg:shortsMedian,median:m,ratio:influenceRatio,n:fromViews?n:useShorts?(numeric(f.shortsSample)||0):n,format:fromViews?'Sampled recent uploads':useShorts?'Latest Shorts':'Audience size',approx:useShorts,last,subs,parts,coverage,earned,score,hasDirect:history.length>0,hasCompetitor:dealContent,dealVideos:dated.filter(v=>competitor.test(text(v))),related,reason,reasonEn,valid:valid&&qualified,titles:titles.join(' '),historyStatus,historyEn,historyKo,cap,breakdown};
}

