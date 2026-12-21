import {mediaLink,type Entry} from './types';
import snapshot from '../../public/data/growth-review-snapshot.json';
export type GrowthReview={id:string;topic:string;url:string;rating:number;titleI18n:string[];summary:string[]};
export type GrowthReviewData={checkedAt:string;ratings:{companyId:string;platform:string;rating:number;reviewCount:number;url:string;collectedAt:string}[];reviews:GrowthReview[]};
export const fallbackReviews=snapshot as GrowthReviewData;
export function marketEvidence(records:Entry[]){
 const candidates=records.filter(e=>!e.deleted&&['community','video'].includes(e.kind)&&mediaLink(e.fields.url)&&(
 e.fields.collectionBatch==='sumsub-public-20261221'||/sumsub/i.test([e.fields.name,e.fields.brand,e.fields.company,e.fields.url,e.fields.sourceBrand].join(' '))||e.fields.sourceType==='Direct'&&/sumsub/i.test(JSON.stringify(e.fields))));
 const all=[...new Map(candidates.map(e=>[mediaLink(e.fields.url),e])).values()];
 return {all,verified:all.filter(e=>e.fields.status==='Verified'&&e.fields.sourceType==='Direct')};
}
export function reviewEvidence(data:GrowthReviewData){
 const reviews=[...new Map(data.reviews.filter(r=>mediaLink(r.url)).map(r=>[r.url,r])).values()];
 const topics=Object.entries(reviews.reduce<Record<string,number>>((a,r)=>{const key=r.topic||'other';a[key]=(a[key]||0)+1;return a},{})).sort((a,b)=>b[1]-a[1]);
 return {reviews,topics,rating:data.ratings.find(r=>r.platform==='G2'),checkedAt:data.checkedAt};
}