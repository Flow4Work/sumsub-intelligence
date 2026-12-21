import {mediaLink} from './types';
import type {Entry} from './types';

export type PublicAssessment={
 qualified:boolean;category:string;categoryEn:string;
 hasDirect:boolean;hasCompetitor?:boolean;related:Entry[];dealVideos?:Entry[];
};

// One short line about content the creator has actually published. It is built only from records
// already stored for that creator and stays empty when nothing is on record.
export function creatorExperience(a:PublicAssessment,brand:string,ko:boolean):string{
 const first=(list:Entry[]|undefined)=>(list||[]).find(v=>mediaLink(v.fields.url)&&(v.fields.name||'').trim())?.fields.name.trim()||'';
 const own=first(a.related);
 if(a.hasDirect&&own)return ko?`${brand} 관련 콘텐츠: “${own}”`:`Covered ${brand}: “${own}”`;
 const deal=first(a.dealVideos);
 if(a.hasCompetitor&&deal)return ko?`경쟁 플랫폼 관련 콘텐츠: “${deal}”`:`Covered a comparable platform: “${deal}”`;
 const topic=(a.qualified?(ko?a.category:a.categoryEn):'')||'';
 if(a.qualified&&topic&&a.related.some(v=>mediaLink(v.fields.url)&&v.fields.name))return ko?`최근 업로드 주제: ${topic}`:`Recent uploads on ${topic}`;
 return '';
}
