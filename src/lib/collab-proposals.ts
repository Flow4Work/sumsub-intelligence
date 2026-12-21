import type {Entry} from './types';

// Draft outreach ideas for Creator Scout. Every line proposes something to make with a creator;
// none of them describes finished or past work. The English topic names match the scoring groups.
const creatorProposals:Record<string,{en:string;ko:string}>={
  "UChpleBmo18P08aKCIgti38g": {"en":"Create a tutorial on automating KYC checks inside an n8n workflow.","ko":"n8n 워크플로 안에서 KYC 확인을 자동화하는 튜토리얼을 제작합니다."}, // Matt Wolfe
  "UCawZsQWqfGSbCI5yjkdVkTA": {"en":"Record an explainer on how AI agents handle identity verification in an onboarding flow.","ko":"온보딩 흐름에서 AI 에이전트가 신원 인증을 어떻게 처리하는지 해설 영상을 녹화합니다."}, // Matthew Berman
  "UCwSozl89jl2zUDzQ4jGJD3g": {"en":"Film a step-by-step review of building an automated verification workflow with no code.","ko":"노코드로 자동 인증 워크플로를 만드는 과정을 단계별로 리뷰하는 영상을 촬영합니다."}, // Skill Leap AI
  "UCbRP3c757lWg9M-U7TyEkXA": {"en":"Build a developer onboarding demo that verifies a user before granting API access.","ko":"API 접근을 허용하기 전에 사용자를 인증하는 개발자 온보딩 데모를 만듭니다."}, // Theo - t3․gg
  "UC2ojq-nuP8ceeHqiroeKhBA": {"en":"Build an n8n automation that runs a compliance check before a deal moves forward.","ko":"거래가 넘어가기 전에 컴플라이언스 확인을 돌리는 n8n 자동화를 만듭니다."}, // Nate Herk | AI Automation
  "UCINkul2kgQYqt4GuD-352DQ": {"en":"Film a build-along that adds document verification to an AI agent's signup step.","ko":"AI 에이전트의 가입 단계에 서류 인증을 붙이는 빌드얼롱을 촬영합니다."}, // Derek Cheung | AI Agents Automation
  "UCMwVTLZIRRUyyVrkjDpn4pA": {"en":"Record an episode on why AI agents fail in production and how verified inputs prevent it.","ko":"AI 에이전트가 운영 환경에서 실패하는 이유와 검증된 입력이 이를 막는 방식을 다루는 에피소드를 녹화합니다."}, // Cole Medin
  "UCHhYXsLBEVVnbvsq57n1MTQ": {"en":"Create a short tutorial on automating customer checks with AI tools.","ko":"AI 도구로 고객 확인을 자동화하는 짧은 튜토리얼을 제작합니다."}, // The AI Advantage
  "UCn8ujwUInbJkBhffxqAPBVQ": {"en":"Co-host a workshop on adding compliance steps to client AI builds.","ko":"고객용 AI 빌드에 컴플라이언스 단계를 추가하는 워크숍을 함께 진행합니다."}, // Dave Ebbelaar
  "UCPGrgwfbkjTIgPoOh2q1BAg": {"en":"Film a multi-agent workflow where a failed check routes the case to a human reviewer.","ko":"확인에 실패한 건을 사람 검토자에게 넘기는 멀티 에이전트 워크플로를 촬영합니다."}, // David Ondrej
  "UCui4jxDaMb53Gdh-AZUTPAg": {"en":"Record a case on rolling out AI automation for a small business with compliance built in.","ko":"컴플라이언스를 포함해 중소기업에 AI 자동화를 적용한 사례를 녹화합니다."}, // Liam Ottley
  "UCfJT_eYDTmDE-ovKaxVE1ig": {"en":"Produce a beginner tutorial on connecting an automation platform to a verification service.","ko":"자동화 플랫폼과 인증 서비스를 연결하는 입문 튜토리얼을 만듭니다."}, // Kevin Stratvert
};
const topicProposals:Record<string,{en:string;ko:string}>={
  "Compliance & KYC": {"en":"Record a walkthrough of an automated KYC workflow from document upload to decision.","ko":"서류 업로드부터 판정까지 자동화된 KYC 워크플로를 실사로 보여 줍니다."},
  "AI Automation & Agents": {"en":"Build an n8n workflow that puts an AI agent and a verification step in the same process.","ko":"AI 에이전트와 인증 단계를 같은 프로세스에 넣는 n8n 워크플로를 만듭니다."},
  "Marketing Ops & CRM": {"en":"Film how a CRM automation can qualify and verify leads before they reach sales.","ko":"CRM 자동화가 리드를 영업에 넘기기 전에 선별하고 인증하는 방식을 영상으로 보여 줍니다."},
  "Developers & APIs": {"en":"Record a developer onboarding guide that calls a verification API in a few lines of code.","ko":"몇 줄의 코드로 인증 API를 호출하는 개발자 온보딩 가이드를 녹화합니다."},
  "AI Tools & Workflows": {"en":"Create a tutorial that chains AI tools into one repeatable workflow.","ko":"여러 AI 도구를 하나의 반복 가능한 워크플로로 묶는 튜토리얼을 제작합니다."},
  "Fintech, Payments & Crypto": {"en":"Film an episode on automating fintech onboarding without adding friction.","ko":"마찰을 늘리지 않고 핀테크 온보딩을 자동화하는 에피소드를 촬영합니다."},
  "Tech & AI News": {"en":"Produce a news segment on how regulation is changing AI-driven onboarding.","ko":"규제가 AI 기반 온보딩을 어떻게 바꾸고 있는지 다루는 뉴스 세그먼트를 제작합니다."},
  "Productivity & Workflows": {"en":"Record a setup walkthrough that removes manual checks from a daily workflow.","ko":"일일 업무에서 수작업 확인을 없애는 세팅 실사 영상을 녹화합니다."},
};
const defaultProposal={en:'We would like to discuss a piece of content to make together.',ko:'함께 만들 콘텐츠를 논의하고 싶습니다.'};

export function collabProposal(e:Entry,categoryEn:string,ko:boolean):string{
 const pick=creatorProposals[e.fields.channelId||'']||topicProposals[categoryEn]||defaultProposal;
 return ko?pick.ko:pick.en;
}
export const outreachProposal={
 en:(name:string,brand:string,idea:string)=>`Hi ${name}, we would love to explore a creator collaboration with ${brand}. Proposal: ${idea} Please let us know your availability and collaboration terms.`,
 ko:(name:string,brand:string,idea:string)=>`안녕하세요, ${name}님. ${brand}의 크리에이터 협업을 제안드립니다. 제안: ${idea} 진행 가능 여부와 협업 조건을 알려주시면 감사하겠습니다.`,
};
export const proposalCreatorIds=Object.keys(creatorProposals);
