/* Exact, data-driven scoreboards and discipline cards for football lessons. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={ru:{blue:'Синие',red:'Красные',score:'Счёт в учебном матче',card:'Карточка судьи',yellow:'Жёлтая',redCard:'Красная',out:'Вне поля',male:'Футболист',female:'Футболистка'},uk:{blue:'Сині',red:'Червоні',score:'Рахунок у навчальному матчі',card:'Картка арбітра',yellow:'Жовта',redCard:'Червона',out:'Поза полем',male:'Футболіст',female:'Футболістка'},en:{blue:'Blue team',red:'Red team',score:'Practice match score',card:'Referee’s card',yellow:'Yellow',redCard:'Red',out:'Off the pitch',male:'Male player',female:'Female player'}};
function shirt(color){return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 15 10 29 20 48 30 40V88H70V40L80 48 90 29 70 15 60 12Q50 27 40 12Z" fill="${color}" stroke="white" stroke-width="3"/></svg>`}
function picture(v,lang='en'){
 const c=copy[lang]||copy.en;
 if(v?.match){const {blue,red}=v.match;if(![blue,red].every(n=>Number.isInteger(n)&&n>=0&&n<=9))return '';
 return `<figure class="kit-picture football-visual match-visual" role="img" aria-label="${esc(c.score+': '+c.blue+' '+blue+', '+c.red+' '+red)}"><div class="match-scene"><div class="match-heading">⚽ ${c.score}</div><div class="match-score"><div class="match-team">${shirt('#1d6aca')}<span>${c.blue}</span></div><b class="match-digits">${blue}<span>:</span>${red}</b><div class="match-team">${shirt('#e54642')}<span>${c.red}</span></div></div><div class="match-pitch" aria-hidden="true"><i></i>⚽</div></div></figure>`;
 }
 if(v?.card){const {color,player,sentOff,count=1}=v.card;if(![1,2].includes(count))return ''; if(!['yellow','red'].includes(color)||sentOff&&color!=='red')return '';
 const who=player==='female'?'female':player==='male'?'male':null;
 const file=who==='female'?'mood-nervous.webp':'number-nine.webp';
 return `<figure class="kit-picture football-visual discipline-visual" role="img" aria-label="${esc(c.card+(count===2?' × 2':'')+': '+(color==='red'?c.redCard:c.yellow)+(who?', '+c[who]:'')+(sentOff?', '+c.out:''))}"><div class="discipline-scene${sentOff?' sent-off':''}">${who?`<img class="discipline-player" src="images/${file}" alt="${esc(c[who])}" decoding="async">`:''}${Array.from({length:count},()=>`<div class="referee-card ${color}" aria-hidden="true"></div>`).join('')}${sentOff?`<div class="pitch-exit"><span aria-hidden="true">⇥</span><strong>${c.out}</strong></div>`:''}</div></figure>`;
 }
 return '';
}
root.EsProfeFootballVisuals={picture};
})(window);
