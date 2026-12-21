// Which integrations are shown for this portfolio.
// Generated per company from the job posting and the target market:
//   - koreaMarket=true only when the role/company clearly targets Korea (Naver regional APIs then appear).
//   - each feature flag mirrors a feature that is actually enabled in this portfolio.
import {providers,type Provider} from './integration-catalog';

export type IntegrationProfile={
 company:string;
 targetMarkets:string[];
 koreaMarket:boolean;
 ai:boolean;
 research:boolean;
 creator:boolean;
};

// Sumsub — global identity verification company, role: Marketing Automation Specialist (Middle).
// Target markets: UK / EU / US / global. Korea is not a core market → Naver APIs are hidden.
export const integrationProfile:IntegrationProfile={
 company:'Sumsub',
 targetMarkets:['GLOBAL','UK','EU','US'],
 koreaMarket:false,
 ai:true,
 research:true,
 creator:true,
};

export function providerVisible(p:Provider,profile:IntegrationProfile=integrationProfile){
 if(p.scope==='kr') return profile.koreaMarket;
 if(p.group==='ai') return profile.ai;
 if(p.group==='search'||p.group==='extract') return profile.research;
 if(p.group==='creator') return profile.creator;
 return false;
}

export function visibleProviders(profile:IntegrationProfile=integrationProfile){
 return providers.filter(p=>providerVisible(p,profile));
}
