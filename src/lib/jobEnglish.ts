import type { MatchReport, DetectedRequirement } from './jobMatch';
import { tr } from '@/i18n';

export function englishSummary({concepts,counts,requirements}: MatchReport) {
  const join=(labels:string[])=>labels.length<2?labels.join(''):labels.slice(0,-1).join(', ')+' and '+labels[labels.length-1];
  const items=(kind:string)=>concepts.filter(c=>c.status===kind).map(c=>tr(c.label));
  const result:string[]=[];
  if(!concepts.length)return ['No skills in my portfolio were detected. Try a more detailed job description.'];
  if(counts.match)result.push('Demonstrated skills include '+join(items('match').slice(0,6))+'.');
  const has=(...ids:string[])=>concepts.some(c=>ids.includes(c.id));
  const fields=[];
  if(has('powerbi','dax','ssas','model','bi','kpi'))fields.push('business intelligence');
  if(has('llm','prompt','automation','tts'))fields.push('applied AI');
  if(has('product','po','mvp','specs','needs'))fields.push('product and business analysis');
  if(fields.length)result.push('This role draws on my experience in '+join(fields)+'.');
  if(counts.transfer)result.push('Transferable skills to discuss include '+join(items('transfer'))+'.');
  if(counts.gap)result.push('My portfolio does not document experience in '+join(items('gap'))+'.');
  const check=requirements.filter(r=>r.status!=='match').map(r=>tr(r.label).toLowerCase());
  if(check.length)result.push('Other requirements to discuss include '+join(check)+'.');
  if(!counts.gap&&counts.match>3)result.push('Every technical skill identified has supporting or transferable experience.');
  return result;
}
export function englishRequirement(req:DetectedRequirement){
  if(req.id==='years')return 'The role asks for '+req.found.replace(/ans|annees/,'years').replace(' a ',' to ')+'. My experience includes nearly six years in BI and data, followed by product development since 2024.';
  if(req.id==='location')return /remote|teletravail/.test(req.found)?'Remote work is mentioned. The arrangements are open for discussion.':req.status==='match'?'The role is in my target area of Geneva and Vaud.':'The role is outside my preferred area. Let’s discuss the location.';
  if(req.id==='english')return req.status==='match'?'Working proficiency in English.':'The role calls for more than my stated working proficiency in English.';
  return tr(req.note);
}
