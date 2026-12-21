// Integration catalog shared by the Settings UI (client) and the server routes.
// Groups are ordered exactly as the Settings page renders them:
//   AI Models → Search & Discovery → Content Extraction → Creator Data → Regional Data
// Only providers that match the company's target market and the features the portfolio
// actually uses are shown (see integration-profile.ts).
export type IntegrationGroupId='ai'|'search'|'extract'|'creator'|'regional';
export type MarketScope='global'|'kr';

export const integrationGroups=[
 {id:'ai',en:'AI Models',ko:'AI 모델'},
 {id:'search',en:'Search & Discovery',ko:'검색·발견'},
 {id:'extract',en:'Content Extraction',ko:'콘텐츠 추출'},
 {id:'creator',en:'Creator Data',ko:'크리에이터 데이터'},
 {id:'regional',en:'Regional Data',ko:'지역 데이터'},
] as const satisfies readonly {id:IntegrationGroupId;en:string;ko:string}[];

export type Provider={
 id:'glm'|'bai'|'serper'|'tavily'|'exa'|'firecrawl'|'jina'|'youtube'|'naver'|'ads';
 name:string;
 ko:string;
 group:IntegrationGroupId;
 scope:MarketScope;
 role?:'primary'|'fallback';
 en:string;
 description:string;
 keys:string[];
 labels:string[];
 url:string;
 /** AI providers: endpoint and default model that the server actually calls. */
 baseUrl?:string;
 model?:string;
};

export const providers: readonly Provider[]=[
 // ── AI Models ───────────────────────────────────────────────────────────────
 {id:'glm',name:'GLM',ko:'GLM',group:'ai',scope:'global',role:'primary',en:'Primary model · Leo Agent & Creator Scout judgement',description:'Leo Agent·Creator Scout 판단 기본 모델',keys:['ZAI_API_KEY'],labels:['API Key'],url:'https://z.ai/',baseUrl:'https://api.z.ai/api/coding/paas/v4',model:'glm-5.3-flash'},
 {id:'bai',name:'B.AI DeepSeek',ko:'B.AI DeepSeek',group:'ai',scope:'global',role:'fallback',en:'Fallback model · OpenAI compatible',description:'GLM 실패 시 자동 대체 모델',keys:['BAI_API_KEY'],labels:['API Key'],url:'https://www.b.ai/',baseUrl:'https://api.b.ai/v1',model:'deepseek-v4.1-flash'},
 // ── Search & Discovery ──────────────────────────────────────────────────────
 {id:'serper',name:'Serper',ko:'Serper',group:'search',scope:'global',en:'Google search results',description:'구글 검색 결과',keys:['SERPER_API_KEY'],labels:['API Key'],url:'https://serper.dev/'},
 {id:'tavily',name:'Tavily',ko:'Tavily',group:'search',scope:'global',en:'Web research and discovery',description:'웹 검색 및 자료 탐색',keys:['TAVILY_API_KEY'],labels:['API Key'],url:'https://app.tavily.com/'},
 {id:'exa',name:'Exa',ko:'Exa',group:'search',scope:'global',en:'Semantic source discovery',description:'의미 기반 자료 탐색',keys:['EXA_API_KEY'],labels:['API Key'],url:'https://dashboard.exa.ai/'},
 // ── Content Extraction ──────────────────────────────────────────────────────
 {id:'firecrawl',name:'Firecrawl',ko:'Firecrawl',group:'extract',scope:'global',en:'Web page extraction',description:'웹페이지 본문 수집',keys:['FIRECRAWL_API_KEY'],labels:['API Key'],url:'https://www.firecrawl.dev/'},
 {id:'jina',name:'Jina Reader',ko:'Jina Reader',group:'extract',scope:'global',en:'Original source retrieval',description:'원문 페이지 확인',keys:['JINA_API_KEY'],labels:['API Key'],url:'https://jina.ai/reader/'},
 // ── Creator Data ────────────────────────────────────────────────────────────
 {id:'youtube',name:'YouTube Data API',ko:'YouTube Data API',group:'creator',scope:'global',en:'Creator and video discovery',description:'크리에이터·영상 검색',keys:['YOUTUBE_API_KEY'],labels:['API Key'],url:'https://console.cloud.google.com/apis/library/youtube.googleapis.com'},
 // ── Regional Data (Korea market only) ───────────────────────────────────────
 {id:'naver',name:'NAVER API HUB',ko:'네이버 API HUB',group:'regional',scope:'kr',en:'Blog, news, cafe, shopping and search trends',description:'블로그·뉴스·카페·쇼핑·검색 관심도',keys:['NAVER_API_HUB_CLIENT_ID','NAVER_API_HUB_CLIENT_SECRET'],labels:['Client ID','Client Secret'],url:'https://www.ncloud.com/'},
 {id:'ads',name:'Naver Search Ads',ko:'네이버 검색광고',group:'regional',scope:'kr',en:'Monthly keyword volume and competition',description:'키워드 월간 검색량·경쟁도',keys:['NAVER_SEARCH_ADS_CUSTOMER_ID','NAVER_SEARCH_ADS_API_KEY','NAVER_SEARCH_ADS_SECRET_KEY'],labels:['Customer ID','API Key','Secret Key'],url:'https://searchad.naver.com/'},
];

export type ProviderId=Provider['id'];
export type ConnectionState='connected'|'not_verified'|'not_connected'|'rate_limited'|'quota'|'invalid_credentials'|'unreachable'|'error';

/** Status labels shown in Settings. Every state comes from an actual provider call (or the absence of one). */
export const stateLabels:Record<ConnectionState,[string,string]>={
 connected:['Connected','연결됨'],
 not_verified:['Not verified','미검증'],
 not_connected:['Not Connected','미연결'],
 rate_limited:['Rate Limited','호출 제한'],
 quota:['Quota exceeded','사용량 초과'],
 invalid_credentials:['Invalid credentials','인증 오류'],
 unreachable:['Unreachable','연결 불가'],
 error:['Connection failed','연결 실패'],
};
export const stateLabel=(state:ConnectionState)=>stateLabels[state][0];

export type ConnectionInfo={
 id:ProviderId;
 configured:boolean;
 source:'saved'|'env'|'none';
 state:ConnectionState;
 status:string;
 verifiedAt?:string;
 checkedAt?:string;
 detail?:string;
 model?:string;
};
