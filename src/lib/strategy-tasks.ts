export type Task={id:string;en:string;ko:string;start:number;end:number;done:boolean;kind:string;sourceUrl?:string;channels?:string[];steps?:string[];stepsKo?:string[];status?:"planned"|"active"|"approval"|"waiting";progressDay?:number;phase?:number;milestones?:{day:number;en:string;ko:string}[];dependsOn?:string[];repeatEvery?:number;workDays?:number};
export const roadmapPhases:string[][]=[["Onboarding & stack audit","온보딩·스택 점검"],["Automations & integrations","자동화·연동 구축"],["AI-powered workflows","AI 워크플로"],["Improve, refactor & report","개선·리팩터·리포트"]];
export const initial:Task[]=[
  {
    "id": "product-preview",
    "phase": 0,
    "start": 1,
    "end": 1,
    "kind": "research",
    "en": "Hands-on stack walkthrough",
    "ko": "스택 직접 둘러보기",
    "channels": [
      "product",
      "docs"
    ],
    "steps": [
      "Explore docs, Workflow Automation and sandbox"
    ],
    "stepsKo": [
      "문서·워크플로 자동화·샌드박스 살펴보기"
    ],
    "status": "planned",
    "done": true
  },
  {
    "id": "onboarding",
    "phase": 0,
    "start": 1,
    "end": 8,
    "kind": "research",
    "en": "Shadow the Solutions Architect",
    "ko": "솔루션 아키텍트와 동행",
    "channels": [
      "slack",
      "docs",
      "product"
    ],
    "steps": [
      "Learn priorities, owners and escalation paths",
      "Meet CRM, Growth, Analytics and Web teams"
    ],
    "stepsKo": [
      "우선순위·담당자·에스컬레이션 경로 파악",
      "CRM·그로스·분석·웹 팀과 인사"
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "product-research",
    "phase": 0,
    "start": 2,
    "end": 16,
    "kind": "research",
    "en": "Marketing stack & API audit",
    "ko": "마케팅 스택·API 점검",
    "channels": [
      "chatgpt",
      "product",
      "docs"
    ],
    "steps": [
      "Map CRM, Web, Analytics and n8n workflows",
      "Note JSON transforms, webhooks and triggers"
    ],
    "stepsKo": [
      "CRM·웹·분석·n8n 워크플로 구조 정리",
      "JSON 변환·웹훅·트리거 기록"
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "baseline",
    "phase": 0,
    "start": 6,
    "end": 20,
    "kind": "analytics",
    "en": "HubSpot funnel baseline",
    "ko": "HubSpot 퍼널 기준선",
    "channels": [
      "analytics",
      "docs",
      "slack"
    ],
    "steps": [
      "Define signup → sandbox → first verification",
      "Audit inbound lead hand-off time"
    ],
    "stepsKo": [
      "가입→샌드박스→첫 인증 이벤트 정의",
      "인바운드 리드 전달 시간 점검"
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "partner-pilot",
    "phase": 1,
    "start": 16,
    "end": 36,
    "kind": "partner",
    "en": "API & webhook connection map",
    "ko": "API·웹훅 연결 지도",
    "channels": [
      "analytics",
      "docs",
      "slack"
    ],
    "steps": [
      "Connect forms, CRM and Slack via webhooks",
      "Use native integrations where they exist"
    ],
    "stepsKo": [
      "폼·CRM·Slack을 웹훅으로 연결",
      "가능하면 네이티브 연동 우선 사용"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "onboarding",
      "product-research"
    ]
  },
  {
    "id": "partner-perk-launch",
    "phase": 1,
    "start": 20,
    "end": 42,
    "kind": "campaign",
    "en": "Lead routing automation in n8n",
    "ko": "n8n 리드 라우팅 자동화",
    "channels": [
      "n8n",
      "analytics",
      "slack"
    ],
    "steps": [
      "Build n8n routing from web forms to HubSpot",
      "Send Slack alerts with enriched lead data"
    ],
    "stepsKo": [
      "웹 폼→HubSpot n8n 라우팅 구축",
      "보강된 리드 데이터로 Slack 알림 발송"
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "search-growth",
    "phase": 1,
    "start": 26,
    "end": 40,
    "kind": "video",
    "en": "n8n workflow build walkthroughs",
    "ko": "n8n 워크플로 구축 영상",
    "channels": [
      "n8n",
      "youtube",
      "docs"
    ],
    "steps": [
      "Record short n8n builds for the team",
      "Share reusable templates with each demo"
    ],
    "stepsKo": [
      "팀 공유용 n8n 구축 영상 기록",
      "영상마다 재사용 템플릿 공개"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "baseline"
    ]
  },
  {
    "id": "founder-referral-pilot",
    "phase": 1,
    "start": 44,
    "end": 60,
    "kind": "campaign",
    "en": "HubSpot & Salesforce sync pilot",
    "ko": "HubSpot·Salesforce 동기화 시험",
    "channels": [
      "analytics",
      "docs",
      "gmail"
    ],
    "steps": [
      "Pilot the native HubSpot integration",
      "Sync verification events into Salesforce"
    ],
    "stepsKo": [
      "HubSpot 네이티브 연동 시험 운영",
      "인증 이벤트를 Salesforce로 동기화"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "partner-perk-launch"
    ]
  },
  {
    "id": "catalogue-experiment",
    "phase": 2,
    "start": 38,
    "end": 54,
    "kind": "experiment",
    "en": "AI lead classification test",
    "ko": "AI 리드 분류 실험",
    "channels": [
      "chatgpt",
      "analytics",
      "docs"
    ],
    "steps": [
      "Classify inbound leads with an LLM API",
      "Compare accuracy with manual tagging"
    ],
    "stepsKo": [
      "LLM API로 인바운드 리드 분류",
      "수동 태깅과 정확도 비교"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "baseline"
    ]
  },
  {
    "id": "trust",
    "phase": 2,
    "start": 52,
    "end": 68,
    "kind": "conversion",
    "en": "AI-powered internal tools",
    "ko": "AI 내부 도구 제작",
    "channels": [
      "chatgpt",
      "claude",
      "analytics"
    ],
    "steps": [
      "Build one internal tool with an LLM API",
      "Start with a brief for the Growth team"
    ],
    "stepsKo": [
      "LLM API로 내부 도구 1개 제작",
      "그로스 팀 요청서에서 출발"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "product-research"
    ]
  },
  {
    "id": "activation",
    "phase": 2,
    "start": 64,
    "end": 80,
    "kind": "testing",
    "en": "Experiment with new AI use cases",
    "ko": "새 AI 활용 사례 실험",
    "channels": [
      "chatgpt",
      "analytics",
      "docs"
    ],
    "steps": [
      "Run two small AI tests; keep what works",
      "Turn useful ones into working solutions"
    ],
    "stepsKo": [
      "작은 AI 실험 2개 실행 후 채택",
      "쓸모 있는 것은 실제 솔루션으로"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "catalogue-experiment"
    ]
  },
  {
    "id": "first-redemption-experiment",
    "phase": 2,
    "start": 70,
    "end": 84,
    "kind": "experiment",
    "en": "LLM review-intelligence digest",
    "ko": "LLM 리뷰 인텔리전스 다이제스트",
    "channels": [
      "chatgpt",
      "analytics",
      "slack"
    ],
    "steps": [
      "Summarize G2 and Trustpilot themes weekly",
      "Alert the team when a theme spikes"
    ],
    "stepsKo": [
      "G2·Trustpilot 리뷰 주제를 매주 요약",
      "주제 급증 시 팀에 알림"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "trust"
    ]
  },
  {
    "id": "report-automation",
    "phase": 3,
    "start": 60,
    "end": 76,
    "kind": "building",
    "en": "Improve & refactor existing workflows",
    "ko": "기존 워크플로 개선·리팩터",
    "channels": [
      "n8n",
      "analytics",
      "github"
    ],
    "steps": [
      "Refactor two existing n8n workflows",
      "Document before/after and error rates"
    ],
    "stepsKo": [
      "기존 n8n 워크플로 2개 리팩터",
      "개선 전후와 오류율 문서화"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "partner-perk-launch"
    ]
  },
  {
    "id": "scale",
    "phase": 3,
    "start": 77,
    "end": 88,
    "kind": "growth",
    "en": "Make repetitive processes disappear",
    "ko": "반복 업무 없애기",
    "channels": [
      "analytics",
      "docs",
      "slack"
    ],
    "steps": [
      "Automate the top three manual requests",
      "Measure hours saved per workflow"
    ],
    "stepsKo": [
      "반복 요청 상위 3개 자동화",
      "워크플로별 절감 시간 측정"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "report-automation"
    ]
  },
  {
    "id": "lifecycle",
    "phase": 3,
    "start": 81,
    "end": 90,
    "kind": "conversion",
    "en": "Troubleshoot data-flow issues",
    "ko": "데이터 흐름 문제 해결",
    "channels": [
      "n8n",
      "slack",
      "docs"
    ],
    "steps": [
      "Add error alerts and retry checks",
      "Write a runbook for common failures"
    ],
    "stepsKo": [
      "오류 알림·재시도 점검 추가",
      "흔한 장애 대응 런북 작성"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "report-automation"
    ]
  },
  {
    "id": "weekly-growth",
    "phase": 3,
    "start": 1,
    "end": 90,
    "kind": "documentation",
    "en": "Weekly automation notes",
    "ko": "주간 자동화 노트",
    "channels": [
      "docs",
      "analytics",
      "slack"
    ],
    "steps": [
      "Share shipped workflows and next steps"
    ],
    "stepsKo": [
      "배포한 워크플로와 다음 단계 공유"
    ],
    "status": "planned",
    "done": false
  },
  {
    "id": "monthly-report",
    "phase": 3,
    "start": 30,
    "end": 90,
    "kind": "documentation",
    "en": "Monthly automation memo",
    "ko": "월간 자동화 메모",
    "channels": [
      "docs",
      "analytics",
      "slack"
    ],
    "steps": [
      "Memo: results, blockers and next ideas"
    ],
    "stepsKo": [
      "성과·장애·다음 아이디어 1페이지 정리"
    ],
    "status": "planned",
    "done": false,
    "repeatEvery": 30,
    "workDays": 3
  },
  {
    "id": "quarter-review",
    "phase": 3,
    "start": 86,
    "end": 90,
    "kind": "documentation",
    "en": "90-day automation review",
    "ko": "90일 자동화 리뷰",
    "channels": [
      "docs",
      "analytics",
      "slack"
    ],
    "steps": [
      "Document what worked and next bets"
    ],
    "stepsKo": [
      "성과와 다음 자동화 과제 문서화"
    ],
    "status": "planned",
    "done": false,
    "dependsOn": [
      "activation",
      "report-automation"
    ]
  }
];
const previousRoadmapVersion = '20261218-workstreams-v2';
const experimentRoadmapVersion = '20261220-growth-experiments-v3';
const roadmapVersion = '20261221-sumsub-posting-v2';
const previousChannels: Record<string, string[]> = {
  "product-research": [
    "chatgpt"
  ],
  "onboarding": [
    "slack",
    "docs"
  ],
  "baseline": [
    "analytics",
    "docs"
  ],
  "search-growth": [
    "analytics"
  ],
  "partner-pilot": [
    "reddit",
    "gmail"
  ],
  "scale": [
    "analytics"
  ],
  "trust": [
    "chatgpt"
  ],
  "activation": [
    "analytics"
  ],
  "lifecycle": [
    "gmail",
    "analytics"
  ],
  "weekly-growth": [
    "docs"
  ],
  "report-automation": [
    "analytics",
    "chatgpt"
  ],
  "monthly-report": [
    "docs"
  ],
  "quarter-review": [
    "docs"
  ]
};

function upgradeRoadmap(tasks: Task[]): Task[] {
  const defaults = new Map(initial.map(task => [task.id, task]));
  const upgraded = tasks.map(saved => {
    const task = saved;
    const current = defaults.get(task.id);
    if (!current) return task;

    const oldChannels = previousChannels[task.id];
    const channels = oldChannels && JSON.stringify(task.channels) === JSON.stringify(oldChannels)
      ? current.channels : task.channels;
    if (task.id !== 'product-research') return {...task, channels};

    const defaultTiming = task.start === 1 && task.end === 1 && task.progressDay === undefined;
    const defaultSteps = task.steps?.length === 1 && task.steps[0] === "Product research and the current growth analysis are complete before joining.";
    const defaultStepsKo = task.stepsKo?.length === 1 && task.stepsKo[0] === "입사 전 제품 분석과 성장 리서치를 완료했습니다.";
    return {...task, channels,
      en: task.en === 'Product research' ? current.en : task.en,
      ko: task.ko === '제품 이해' ? current.ko : task.ko,
      end: defaultTiming ? current.end : task.end,
      done: defaultTiming && defaultSteps && defaultStepsKo && task.status === 'planned' ? current.done : task.done,
      steps: defaultSteps ? current.steps : task.steps,
      stepsKo: defaultStepsKo ? current.stepsKo : task.stepsKo,
    };
  });

  for (const [id, before] of [["product-preview",null],["founder-referral-pilot","scale"],["first-redemption-experiment","lifecycle"]] as const) {
    if (upgraded.some(task => task.id === id)) continue;
    const task = defaults.get(id);
    if (!task) continue;
    const nextIndex = before ? upgraded.findIndex(item => item.id === before) : 0;
    upgraded.splice(nextIndex < 0 ? upgraded.length : nextIndex, 0, task);
  }
  return upgraded;
}

const previousRoleDefaults: Record<string, Partial<Task>> = {
  "baseline": {
    "en": "Growth baseline",
    "ko": "성장 지표 기준선",
    "steps": [
      "Confirm real traffic, signup and paid conversion data with the team."
    ],
    "stepsKo": [
      "실제 유입, 가입, 유료 전환 데이터를 확인합니다."
    ],
    "channels": [
      "analytics",
      "docs",
      "slack"
    ]
  },
  "search-growth": {
    "en": "Search landing pages",
    "ko": "검색 랜딩페이지 개선",
    "steps": [
      "Improve high-intent perk pages; refine using search and conversion data."
    ],
    "stepsKo": [
      "혜택 검색 수요에 맞는 랜딩페이지를 개선하고 실제 반응을 반영합니다."
    ],
    "channels": [
      "analytics",
      "product",
      "docs"
    ]
  },
  "trust": {
    "en": "Offer clarity",
    "ko": "혜택 안내 개선",
    "steps": [
      "Make eligibility, trial charges and cancellation easy to understand."
    ],
    "stepsKo": [
      "혜택 자격과 체험 요금, 해지 조건을 명확하게 안내합니다."
    ],
    "channels": [
      "chatgpt",
      "product",
      "docs",
      "analytics"
    ]
  },
  "lifecycle": {
    "channels": [
      "gmail",
      "analytics",
      "docs",
      "product"
    ]
  },
  "weekly-growth": {
    "channels": [
      "docs",
      "slack",
      "analytics"
    ]
  }
};

function upgradeRoleRoadmap(tasks: Task[]): Task[] {
  const defaults = new Map(initial.map(task => [task.id, task]));
  const upgraded = tasks.map(task => {
    const previous = previousRoleDefaults[task.id];
    const current = defaults.get(task.id);
    if (!previous || !current) return task;
    const copy = {...task};
    for (const key of ['en','ko'] as const) {
      if (previous[key] !== undefined && task[key] === previous[key]) copy[key] = current[key];
    }
    for (const key of ['steps','stepsKo','channels'] as const) {
      if (previous[key] && JSON.stringify(task[key]) === JSON.stringify(previous[key])) copy[key] = current[key];
    }
    return copy;
  });
  for (const [id,anchor] of [["catalogue-experiment","trust"],["partner-perk-launch","founder-referral-pilot"]] as const) {
    if (upgraded.some(task => task.id === id)) continue;
    const task = defaults.get(id);
    if (!task) continue;
    const index = upgraded.findIndex(item => item.id === anchor);
    upgraded.splice(index < 0 ? upgraded.length : index,0,task);
  }
  return upgraded;
}

export function readStoredStrategyTasks(): Task[] {
  try {
    const key = 'sumsub-growth-strategy-v1';
    const revisionKey = 'sumsub-growth-strategy-revision';
    const revision = localStorage.getItem(revisionKey);
    const raw = localStorage.getItem(key);
    if (raw && revision === roadmapVersion) {
      const saved: Task[] = JSON.parse(raw);
      if (Array.isArray(saved) && saved.every(task => task && typeof task.id === 'string' &&
        typeof task.en === 'string' && Number.isFinite(task.start) && Number.isFinite(task.end))) {
        if (revision === roadmapVersion) return saved;
        const upgraded = upgradeRoleRoadmap(revision === previousRoadmapVersion ? upgradeRoadmap(saved) : saved);
        try {
          localStorage.setItem(key, JSON.stringify(upgraded));
          localStorage.setItem(revisionKey, roadmapVersion);
        } catch { /* The upgraded plan can still be used for this session. */ }
        return upgraded;
      }
    }
    if (raw && !localStorage.getItem(key + '-before-workstreams-v2')) {
      localStorage.setItem(key + '-before-workstreams-v2', raw);
    }
    localStorage.setItem(key, JSON.stringify(initial));
    localStorage.setItem(revisionKey, roadmapVersion);
  } catch { /* Use defaults if the saved plan is unreadable. */ }
  return initial;
}
export const planDetails:Record<string,{priority:string;evidence:string;evidenceKo:string;hypothesis:string;hypothesisKo:string;brief:string;briefKo:string;kpi:string;kpiKo:string;gate:string;gateKo:string;url:string}>={
  "product-preview": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Explore docs, Workflow Automation and sandbox",
    "briefKo": "문서·워크플로 자동화·샌드박스 살펴보기",
    "kpi": "Initial product walkthrough",
    "kpiKo": "제품 사전 둘러보기",
    "gate": "",
    "gateKo": "",
    "url": "/"
  },
  "onboarding": {
    "priority": "P0",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Shadow the Marketing Ops Solutions Architect. Learn priorities, owners and escalation paths, and meet the CRM, Growth, Analytics and Web teams.",
    "briefKo": "마케팅 옵스 솔루션 아키텍트와 동행하며 우선순위·담당자·에스컬레이션 경로를 익히고 CRM·그로스·분석·웹 팀을 만납니다.",
    "kpi": "One-page onboarding notes and agreed priorities.",
    "kpiKo": "온보딩 노트와 합의된 우선순위 1페이지.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "product-research": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Map CRM, Web, Analytics and existing n8n workflows. Note APIs, webhooks, JSON transforms, triggers and where repetitive work happens.",
    "briefKo": "CRM·웹·분석·기존 n8n 워크플로 구조를 정리하고 API·웹훅·JSON 변환·트리거·반복 구간을 기록합니다.",
    "kpi": "Documented stack map and a shortlist of automations to prioritise.",
    "kpiKo": "스택 지도와 우선 자동화 후보 목록 문서화.",
    "gate": "Complete the audit and share one prioritized automation.",
    "gateKo": "점검을 마치고 우선 자동화 한 가지를 공유합니다.",
    "url": "/market-research/competitors"
  },
  "baseline": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Define signup, sandbox activation, first verification and paid events in HubSpot. Compare inbound lead hand-off time and conversion by source and region.",
    "briefKo": "HubSpot에서 가입·샌드박스 활성화·첫 인증·유료 전환 이벤트를 정의하고 채널·지역별 리드 전달 시간과 전환율을 비교합니다.",
    "kpi": "Weekly step conversion, trial-to-paid, churn and support load.",
    "kpiKo": "주간 단계별 전환율·체험 대비 유료 전환율·이탈·지원 부하.",
    "gate": "",
    "gateKo": "",
    "url": "/"
  },
  "partner-pilot": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Connect marketing tools through APIs, webhooks and native integrations. Start with forms, CRM and Slack; document each payload and owner.",
    "briefKo": "API·웹훅·네이티브 연동으로 마케팅 도구를 연결합니다. 폼·CRM·Slack부터 시작해 각 페이로드와 담당자를 기록합니다.",
    "kpi": "Five reviewed connections; each with a documented payload and owner.",
    "kpiKo": "연결 5건 검토, 각 페이로드·담당자 문서화.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/market-research/channels"
  },
  "partner-perk-launch": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Build and maintain one n8n lead-routing workflow: web form → enrichment → HubSpot → Slack alert. Document triggers, JSON mapping and the error path.",
    "briefKo": "n8n 리드 라우팅 워크플로 하나를 구축·유지합니다. 웹 폼 → 데이터 보강 → HubSpot → Slack 알림 흐름과 트리거·JSON 매핑·오류 경로를 문서화합니다.",
    "kpi": "Lead routing time, enrichment coverage and workflow error rate.",
    "kpiKo": "리드 라우팅 소요 시간, 데이터 보강률, 워크플로 오류율.",
    "gate": "",
    "gateKo": "",
    "url": "/"
  },
  "search-growth": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Record short n8n build walkthroughs for the team, each with a reusable template and notes on webhooks and JSON transforms.",
    "briefKo": "팀을 위한 짧은 n8n 구축 영상을 기록하고, 영상마다 재사용 템플릿과 웹훅·JSON 변환 메모를 함께 공유합니다.",
    "kpi": "Walkthroughs published and templates reused by the team.",
    "kpiKo": "공개한 구축 영상 수와 팀의 템플릿 재사용 수.",
    "gate": "",
    "gateKo": "",
    "url": "/"
  },
  "founder-referral-pilot": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Pilot the native HubSpot integration and sync verification events into Salesforce for one team. Track field match rate and manual fixes.",
    "briefKo": "HubSpot 네이티브 연동을 시험 운영하고 인증 이벤트를 Salesforce로 동기화합니다. 필드 일치율과 수동 수정 건수를 추적합니다.",
    "kpi": "Synced records, field match rate and manual corrections.",
    "kpiKo": "동기화 레코드 수, 필드 일치율, 수동 수정 건수.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/market-research/channels"
  },
  "catalogue-experiment": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Test LLM classification of inbound leads against manual tagging. Start with a labelled sample and an accuracy threshold agreed with the Growth team.",
    "briefKo": "LLM 기반 인바운드 리드 분류를 수동 태깅과 비교합니다. 라벨링된 표본과 그로스 팀과 합의한 정확도 기준부터 시작합니다.",
    "kpi": "Classification accuracy vs manual tags and review time saved.",
    "kpiKo": "수동 태깅 대비 분류 정확도와 절감된 검토 시간.",
    "gate": "",
    "gateKo": "",
    "url": "/market-research/opportunities"
  },
  "trust": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Build one AI-powered internal tool with an LLM API, starting from a brief from the Growth team. Keep prompts, cost and limits documented.",
    "briefKo": "그로스 팀의 요청서를 바탕으로 LLM API를 쓰는 내부 도구 하나를 제작합니다. 프롬프트·비용·한계를 문서화합니다.",
    "kpi": "One tool shipped and hours saved per week.",
    "kpiKo": "도구 1개 출시와 주간 절감 시간.",
    "gate": "",
    "gateKo": "",
    "url": "/"
  },
  "activation": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Experiment with two small AI use cases (classification or extraction) and turn only the useful ones into working solutions.",
    "briefKo": "작은 AI 활용 사례 두 가지(분류·추출)를 실험하고 쓸모 있는 것만 실제 솔루션으로 만듭니다.",
    "kpi": "Experiments run and one useful solution in use.",
    "kpiKo": "실험 건수와 실제로 쓰이는 솔루션 1개.",
    "gate": "",
    "gateKo": "",
    "url": "/market-research/opportunities"
  },
  "first-redemption-experiment": {
    "priority": "",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Use an LLM to summarise G2 and Trustpilot themes weekly and alert the team when a theme spikes. Reviewer claims stay labelled as claims.",
    "briefKo": "LLM으로 G2·Trustpilot 리뷰 주제를 매주 요약하고 주제가 급증하면 팀에 알립니다. 리뷰 작성자 주장은 주장으로 표시합니다.",
    "kpi": "Weekly digest delivered and themes closed.",
    "kpiKo": "주간 다이제스트 발송과 종결한 주제 수.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "report-automation": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Improve and refactor two existing n8n workflows: clear naming, error handling and retries. Document before/after error rates.",
    "briefKo": "기존 n8n 워크플로 두 개를 개선·리팩터합니다. 이름 정리, 오류 처리, 재시도를 적용하고 개선 전후 오류율을 문서화합니다.",
    "kpi": "Error rate before/after and maintenance time saved.",
    "kpiKo": "개선 전후 오류율과 절감된 유지보수 시간.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "scale": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Pick the three most frequent manual marketing requests and automate them with n8n. Measure hours saved per workflow.",
    "briefKo": "마케팅 팀의 반복 수동 요청 상위 3개를 n8n으로 자동화합니다. 워크플로별 절감 시간을 측정합니다.",
    "kpi": "Hours saved per workflow and requests automated.",
    "kpiKo": "워크플로별 절감 시간과 자동화한 요청 수.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "lifecycle": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Troubleshoot integration and data-flow issues: add error alerts and retry checks to the workflows you own, and write a runbook for common failures.",
    "briefKo": "연동·데이터 흐름 문제를 해결합니다. 담당 워크플로에 오류 알림과 재시도 점검을 추가하고 흔한 장애 대응 런북을 작성합니다.",
    "kpi": "Mean time to detect and resolve; runbook coverage.",
    "kpiKo": "탐지·해결 평균 시간과 런북 적용 범위.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "weekly-growth": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Share shipped workflows, fixes and next steps in a short written update.",
    "briefKo": "배포한 워크플로, 수정 사항, 다음 단계를 짧은 글로 공유합니다.",
    "kpi": "One concise written update per week; no presentation assumed.",
    "kpiKo": "주간 서면 업데이트 1개. 별도 발표는 전제하지 않음.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "monthly-report": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Write a one-page memo on results, blockers and next ideas.",
    "briefKo": "성과와 장애 요인, 다음 아이디어를 한 페이지 메모로 정리합니다.",
    "kpi": "Written memos at day 30 and 60; share asynchronously.",
    "kpiKo": "30일·60일 서면 메모 공유.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  },
  "quarter-review": {
    "priority": "P1",
    "evidence": "",
    "evidenceKo": "",
    "hypothesis": "",
    "hypothesisKo": "",
    "brief": "Document what worked, what did not and the next automation bets.",
    "briefKo": "효과가 있었던 일과 없었던 일, 다음 자동화 과제를 문서로 정리합니다.",
    "kpi": "A short written report and proposed next-quarter priorities.",
    "kpiKo": "서면 리포트와 다음 분기 우선순위 제안.",
    "gate": "Use confirmed data and available resources; obtain approval where required.",
    "gateKo": "확인된 데이터와 가용 리소스를 사용하고 필요한 경우 승인 후 실행.",
    "url": "/"
  }
};
