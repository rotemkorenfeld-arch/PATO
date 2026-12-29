import {esc} from '../../core/ui.js';
// {טקסט} = כיוון שמאל לימין, **מודגש**. חשבון נקרא משמאל לימין גם בתוך משפט עברי.
const EQ=/(?<![\w.])[\dpq](?:[\d.,\/%²pq]*[\d%²pq])?(?: [×=+−\/] [\dpq](?:[\d.,\/%²pq]*[\d%²pq])?)+/g;
export const md=s=>esc(s).split(/(\{.+?\})/).map((t,i)=>i%2?t:t.replace(EQ,m=>`{${m}}`)).join('').replace(/\{(.+?)\}/g,(m,x)=>`<bdi dir="ltr"${/ [=×] /.test(x)?' class="eq"':''}>${x}</bdi>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
