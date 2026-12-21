type Copy = [string, string];
export type Workflow = {id:string; name:Copy; steps:Copy; measurement:Copy; channels:string[]};


export const workflows: Workflow[] = [
  {id:'funnel',name:['HubSpot funnel agent','HubSpot 퍼널 에이전트'],
    steps:['Map visit → pricing view → signup → sandbox → first verification → paid. Define the unit and event for each stage and check where accounts stall before their first successful verification.','방문 → 요금제 조회 → 가입 → 샌드박스 → 첫 인증 → 유료 전환을 정의합니다. 단계별 집계 단위와 이벤트를 정하고 첫 인증 성공 전에 계정이 멈추는 구간을 확인합니다.'],
    measurement:['Report rates by source and region, compare plan cohorts, and pick one experiment. Track churn and support load alongside paid conversion.','채널·지역별 전환율과 요금제 코호트를 비교해 실험 하나를 고릅니다. 유료 전환과 함께 이탈·지원 부하도 봅니다.'],channels:['analytics','docs','slack']},
  {id:'catalogue',name:['Pricing and trial CRO agent','요금제·체험 전환 에이전트'],
    steps:['Pick one surface: pricing cards, trial FAQ or sandbox signup. Draft an A/B test with one change. Keep price, minimum commitment, trial length and cancellation visible wherever the test affects them.','요금제 카드·체험 FAQ·샌드박스 가입 중 한 곳에서 변경 요소 하나만 실험합니다. 관련 화면에서는 가격·최소 금액·체험 기간·해지 방법을 명확히 표시합니다.'],
    measurement:['Define one step-level KPI plus trial-to-paid conversion and churn limits. Set the minimum sample and end date before starting. Stop a variant that breaches the agreed guardrail.','단계별 핵심 지표 하나와 체험 대비 유료 전환·이탈 기준을 정합니다. 시작 전에 최소 표본과 종료일을 확정하고, 허용 기준을 넘으면 해당 안을 중단합니다.'],channels:['analytics','github','docs']},
  {id:'partner',name:['Integration launch agent','연동 출시 에이전트'],
    steps:['Start with one connector (n8n first). Confirm scope and maintenance with the partner, draft a tagged launch page, email and a short demo, and use paid or social links only when approved.','커넥터 한 개(n8n 우선)로 시작합니다. 범위와 유지 보수를 확인하고 추적 가능한 출시 페이지·메일·짧은 데모를 작성합니다. 승인받은 유료·소셜 링크에만 추적 태그를 붙입니다.'],
    measurement:['Compare integration page visits, trial starts and paid conversion by tagged channel. Check support tickets per integration before repeating a launch.','태그별 연동 페이지 방문·체험 시작·유료 전환을 비교하고, 연동별 지원 티켓을 본 뒤 다음 출시 여부를 정합니다.'],channels:['gmail','youtube','x','analytics']},
  {id:'lifecycle',name:['Content distribution agent','콘텐츠 유입 에이전트'],
    steps:['Choose one high-intent query, paid ad or opted-in email segment. Match the message to a relevant solution or docs page, with a clear reason to click and UTMs per placement.','구매 의도 검색어, 검색 광고, 수신 동의 이메일 중 한 가지를 고릅니다. 메시지와 연결할 솔루션·문서 페이지를 맞추고 클릭 이유와 게재 위치별 UTM을 정합니다.'],
    measurement:['Compare solution page views, trial starts and paid CAC by channel. Pause acquisition that leads to shallow visits or low-quality trials.','채널별 솔루션 페이지 조회·체험 시작·유료 고객 획득 비용을 비교합니다. 유효 체험으로 이어지지 않는 유입은 중단합니다.'],channels:['searchconsole','googleads','gmail','analytics']},
];

const taskWorkflows: Record<string,string> = {
  'baseline':'funnel','weekly-growth':'funnel','report-automation':'funnel',
  'catalogue-experiment':'catalogue','trust':'catalogue','activation':'catalogue','first-redemption-experiment':'catalogue',
  'partner-perk-launch':'partner','partner-pilot':'partner','search-growth':'lifecycle','lifecycle':'lifecycle',
};

export function workflowForTask(id:string) {
  return workflows.find(workflow => workflow.id === taskWorkflows[id]);
}
