
let s,timer,pick=null,room='en';
const KEY='gathering2';
const L=(x,l=room)=>x.split('|')[l=='es'?1:0];
const E=x=>String(x).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const fresh=()=>({u:[],v:'setup',p:0,r:0});
try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
s=s||fresh();room=s.room||'en';if(s.custom)applyCustom();
function go(v){s.v=v;pick=null;draw()}
const btn=(t,a,c='')=>`<button class="${c}" onclick="${a}">${L(t)}</button>`;
function add(){const $=id=>document.getElementById(id),name=$('name'),team=$('team'),lang=$('lang'),n=name.value.trim();if(!n||s.u.length>=20)return;s.u.push({n,team:team.value=='1',l:lang.value,pts:0,wins:0});draw();document.getElementById('name').focus()}
function toggleCustom(){const el=document.getElementById('custom-fields');if(el)el.style.display=document.getElementById('game-mode').value==='custom'?'block':'none'}
function pair(en,es){en=(en||'').trim();es=(es||'').trim();en=en||es;es=es||en;return E(en).replace(/\|/g,'/')+'|'+E(es).replace(/\|/g,'/')}
function applyCustom(){if(!s.custom)return;I[4]=I[0];P[4]={n:'Custom game|Partida personalizada',f:s.custom.f.map(x=>pair(x.en,x.es)),d:s.custom.f.map(x=>pair(x.de,x.ds)),r:[pair(s.custom.pre.en,s.custom.pre.es)]}}
function startSelectedGame(){if(document.getElementById('game-mode').value==='custom'){startCustom()}else{delete s.custom;P.length=4;phase(0)}}
function startCustom(){
 const val=id=>(document.getElementById(id)?.value||'').trim();
 const pre={en:val('custom-pre-en'),es:val('custom-pre-es')};
 const f=[0,1,2,3].map(i=>({en:val('cf'+i+'en'),es:val('cf'+i+'es'),de:val('cd'+i+'en'),ds:val('cd'+i+'es')}));
 if(!pre.en&&!pre.es){alert(L('Please enter the situation or pretext.|Escribe la situación o premisa.'));return}
 if(f.some(x=>!x.en&&!x.es)){alert(L('Please name all four factions.|Pon nombre a las cuatro facciones.'));return}
 s.custom={pre,f};applyCustom();phase(4)
}
function phase(p){s.p=p;s.r=0;s.opts=[0,1,2,3];s.u.forEach(u=>{u.out=false;if(p==1){u.pts=0;u.wins=0}});go(p===4?'story':'intro')}
function vote(){s.i=0;s.votes=[];go('pass')}
function cast(c){s.votes[s.i]=c;s.i++;go(s.i<s.u.length?'pass':'gate')}
function reveal(){
 const count=s.opts.map(o=>s.u.filter((u,i)=>!u.out&&s.votes[i]===o).length),max=Math.max(...count),win=s.opts.filter((o,k)=>max&&count[k]==max),gone=[];
 s.u.forEach((u,i)=>{const hit=win.includes(s.votes[i]);
  if(u.out){if(hit)u.pts++}else if(max){if(hit)u.pts++;else{u.out=true;gone.push(u.n)}}});
 s.res={rows:s.opts.map((o,k)=>[o,count[k]]),win,gone};
 const rest=[0,1,2,3].filter(o=>!win.includes(o));s.opts=rest.length>1?rest:[0,1,2,3];
 if(win.length&&rest.length>1)s.res.rest=win;
 go('result')}
function next(){
 const a=s.u.filter(u=>!u.out);s.r++;
 if(s.p===4?true:(s.p?(a.length==1||s.r>=4):s.r>=2)){if(s.p)a.forEach(u=>{u.pts+=3;u.wins++});go('end')}else go('story')}
function clock(n){clearInterval(timer);const el=document.getElementById('clock');timer=setInterval(()=>{el.textContent=--n;el.style.setProperty('--p',n/60);if(n<=0){clearInterval(timer);el.textContent=L('Time!|¡Tiempo!');navigator.vibrate&&navigator.vibrate(400)}},1000)}
const timerUI=()=>`<div class="dial" id="clock" role="timer">60</div>${btn('Start 60-second timer|Iniciar 60 segundos','clock(60)','q')}`;
const scores=()=>'<ol>'+[...s.u].sort((a,b)=>b.pts-a.pts||b.wins-a.wins).map(u=>`<li>${E(u.n)}: ${u.pts} ${L('pts|puntos')}${u.out?' ('+L('exiled|en el exilio')+')':''}</li>`).join('')+'</ol>';
function reset(){if(confirm(L('Erase this game?|¿Borrar esta partida?'))){P.length=4;s={...fresh(),u:s.u.map(u=>({...u,pts:0,wins:0,out:false}))};draw()}}
function draw(){
 clearInterval(timer);s.room=room;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
 const ph=P[s.p],fn=o=>L(ph.f[o]),head=()=>`<p>${L(ph.n)}, ${L('round|ronda')} ${s.r+1}</p>`;let h='';
 if(s.v=='setup')h=`<div class="fan" aria-hidden="true">${I[1].map((x,i)=>`<b class="c${i}">${x}</b>`).join('')}</div><h1>The<br>Gathering</h1>
 ${s.u.map((u,i)=>`<div class="row"><p style="flex:1">${E(u.n)} (${L(u.team?'team|equipo':'solo|individual')}, ${u.l.toUpperCase()})</p><button class="q" aria-label="${L('Remove|Quitar')}" onclick="s.u.splice(${i},1);draw()">✕</button></div>`).join('')}
 <ol class="how">${['Talk and bluff|Hablad y engañad','Choose in secret|Elegid en secreto','Side with the crowd or be exiled|Id con la mayoría o al exilio'].map(x=>`<li>${L(x)}</li>`).join('')}</ol><div class="panel"><div class="row"><input id="name" maxlength="24" placeholder="${L('Player or team name|Nombre de jugador o equipo')}" onkeydown="if(event.key=='Enter')add()"></div>
 <div class="row" style="margin-top:8px"><select id="team"><option value="0">${L('Solo|Individual')}</option><option value="1">${L('Team|Equipo')}</option></select><select id="lang"><option value="en">English</option><option value="es" ${room=='es'?'selected':''}>Español</option></select></div>
 ${btn('Add|Añadir','add()','q')}<p>${s.u.length}/20. ${L('Each player or team gets one vote.|Cada jugador o equipo tiene un voto.')}</p></div>
 <div class="panel"><h2>${L('Game type|Tipo de partida')}</h2><select id="game-mode" onchange="toggleCustom()"><option value="story">${L('The Gathering stories|Historias de The Gathering')}</option><option value="custom">${L('Custom game|Partida personalizada')}</option></select>
 <div id="custom-fields" style="display:none;margin-top:14px"><p>${L('The admin creates one custom round: a situation and four factions. Add both language versions if desired; missing translations use the other version.|El administrador crea una ronda personalizada: una situación y cuatro facciones. Añade ambas versiones si quieres; si falta una traducción se usará la otra.')}</p>
 <label>${L('Situation / pretext|Situación / premisa')}</label>
 <input id="custom-pre-en" placeholder="Situation — English" maxlength="280"><input id="custom-pre-es" placeholder="Situación — Español" maxlength="280">
 ${[0,1,2,3].map(i=>`<div style="border-top:1px solid #ffd27644;margin-top:12px;padding-top:10px"><b>${L('Faction|Facción')} ${i+1}</b><input id="cf${i}en" placeholder="Faction name — English" maxlength="32"><input id="cf${i}es" placeholder="Nombre de facción — Español" maxlength="32"><input id="cd${i}en" placeholder="Description — English" maxlength="110"><input id="cd${i}es" placeholder="Descripción — Español" maxlength="110"></div>`).join('')}
 <p class="small">${L('Custom text is authored by the admin. Provide both languages for a fully bilingual round.|El administrador redacta el contenido. Añade ambos idiomas para una ronda totalmente bilingüe.')}</p>
 </div></div>
 ${s.u.length>1?btn('Start the game|Empezar la partida','startSelectedGame()'):''}`;
 if(s.v=='story')h=`${head()}${s.p===4?`<p>${L('ADMIN-CREATED ROUND|RONDA CREADA POR EL ADMINISTRADOR')}</p>`:''}<h2>${L(ph.r[s.r])}</h2><div class="cards">${s.opts.map(o=>card(o,room,'div')).join('')}</div>${s.p||s.r?`<p>${L('Discuss. Alliances are allowed, and so is betrayal.|Debatid. Se permiten las alianzas y las traiciones.')}</p>`+timerUI():''}${btn('Vote in secret|Votar en secreto','vote()')}`;
 if(s.v=='pass'){const u=s.u[s.i];h=`<p>${L('Pass the device to|Pasad el móvil a',u.l)}</p><h1>${E(u.n)}</h1><p>${L('Nobody else should look.|Que nadie más mire.',u.l)}${u.team?' '+L('Agree as a team.|Decidid en equipo.',u.l):''}</p><button onclick="go('vote')">${L('It’s me|Soy yo',u.l)}</button>`}
 if(s.v=='vote'){const u=s.u[s.i],l=u.l;h=`<h2>${E(u.n)}</h2><p>${u.out?L('You are exiled, but you can still score: which one will win?|Estás en el exilio, pero aún puedes puntuar: ¿cuál ganará?',l):L('Choose the one you think will get the most votes.|Elige la que creas que tendrá más votos.',l)}</p>
 <div class="cards">${s.opts.map(o=>card(o,l,'button',`aria-pressed="${pick===o}" onclick="pick=${o};draw()"`).replace('class="f ',pick===o?'class="f on ':'class="f ')).join('')}</div>
 ${pick===null?'':`<button onclick="cast(pick)">${L('Confirm and hide|Confirmar y ocultar',l)}</button>`}<button class="q" onclick="cast(null)">${L('Skip (abstain)|Abstenerse',l)}</button>`}
 if(s.v=='gate')h=`<h1>${L('All votes are in|Ya están todos los votos')}</h1><p>${L('Put the device where everyone can see it.|Poned el móvil donde todos lo vean.')}</p>${btn('Reveal|Revelar','reveal()')}`;
 if(s.v=='result'){const r=s.res;h=`${head()}<h1>${r.win.length?r.win.map(fn).join(' + '):L('No votes|Sin votos')}</h1>${r.rows.map(([o,c])=>`<div class="bar c${o}">${I[s.p][o]} ${fn(o)}: <b>${c}</b><span style="width:${3+97*c/Math.max(1,...r.rows.map(x=>x[1]))}%"></span></div>`).join('')}
 <h2>${r.gone.length?L('Exiled: |Al exilio: ')+r.gone.map(E).join(', '):L('Nobody is exiled.|Nadie va al exilio.')}</h2>${r.rest&&s.p!==4&&s.r<(s.p?3:1)?`<p>${r.rest.map(fn).join(' + ')}: ${L('resting next round.|descansa la próxima ronda.')}</p>`:''}<p>${L('React, accuse, explain yourselves.|Reaccionad, acusad, explicaos.')}</p>${timerUI()}${btn('Next|Siguiente','next()')}`}
 if(s.v=='end'){const last=s.p==P.length-1;h=`<h1>${s.u.filter(u=>!u.out).map(u=>E(u.n)).join(' + ')}</h1><p>${s.p?L('wins this chapter: +3 points.|gana este capítulo: +3 puntos.')+'</p>'+scores():L('wins the practice! Scores now reset and everyone returns.|gana la práctica. Los puntos vuelven a cero y regresan todos.')+'</p>'}${last?btn('Crown the champion|Coronar al campeón',"go('champ')"):`<p>${L('Everyone returns. Ready?|Vuelven todos. ¿Preparados?')}</p>${btn('Everyone is ready: next chapter|Todos listos: siguiente capítulo',`phase(${s.p+1})`)}`}`}
 if(s.v=='champ'){const key=u=>u.pts*100+u.wins,top=Math.max(...s.u.map(key));h=`<div class="dial">🏆</div><h1>${s.u.filter(u=>key(u)==top).map(u=>E(u.n)).join(' + ')}</h1><h2>${L('Champion of the Gathering.|Gana The Gathering.')}</h2>${scores()}`}
 app.innerHTML=h+`<button class="q" onclick="room=room=='en'?'es':'en';draw()">${room=='en'?'Español':'English'}</button>${s.v!='setup'?btn('New game|Nueva partida','reset()','q'):''}`;
 document.documentElement.lang=room;document.body.dataset.ch=s.v=='setup'?0:s.p;
}
const say=x=>`<div class="say"><small>🎙️ ${L('Read aloud|Leer en voz alta')}</small>${x}</div>`;
function narrate(){
 const top=app.querySelector('.track'),after=(el,x)=>el&&el.insertAdjacentHTML('afterend',say(x));
 if(s.v=='intro')top.insertAdjacentHTML('afterend',`<h1>${L(P[s.p].n)}</h1>`+say(`<p>${L(INTRO[s.p])}</p>`+(LORE[s.p]?s.opts.map(o=>`<p><b>${I[s.p][o]} ${L(P[s.p].f[o])}.</b> ${L(LORE[s.p][o])}</p>`).join(''):''))+btn('Begin|Comenzar',"go('story')"));
 if(s.v=='story'){const h2=app.querySelector('h2'),quiet=!s.p&&!s.r;
  after(h2,L(quiet?'Silence, everyone. No deals, no signals. Trust your instinct and pick the card you think the others will pick.|Silencio. Sin pactos ni señales. Confiad en el instinto y elegid la carta que creáis que elegirán los demás.':'The floor is open. Make your case, form alliances, spread doubts. Promises are free, and nobody has to keep them. Exiles may talk too. When the talking stops, the choosing begins.|Se abre el debate. Defended vuestra postura, haced alianzas, sembrad dudas. Prometer es gratis y nadie está obligado a cumplir. Los exiliados también pueden hablar. Cuando acaben las palabras, empieza la elección.'))}
 if(s.v=='result')after(app.querySelector('h1'),L(s.res.gone.length?'The choice is made. Some of you stand together. Others walk into the night. Now speak: who kept their word, and who betrayed you?|La decisión está tomada. Unos permanecéis juntos. Otros se pierden en la noche. Hablad: ¿quién cumplió su palabra y quién os traicionó?':'The choice is made, and nobody is lost this time. Were you loyal, or just lucky? Speak before the next trial.|La decisión está tomada y esta vez no se pierde nadie. ¿Fue lealtad o suerte? Hablad antes de la próxima prueba.'));
 if(s.v=='end')after(app.querySelector('h1'),L(s.p<P.length-1?'The chapter closes. Raise a hand to the survivors. Now the gates open, the exiles return and old grudges come with them. A new story begins.|El capítulo se cierra. Un aplauso para los supervivientes. Ahora se abren las puertas, vuelven los exiliados y con ellos los viejos rencores. Empieza una nueva historia.':'The last chapter is over. Gather close. It is time to name the one who read this table best.|El último capítulo ha terminado. Acercaos. Es hora de nombrar a quien mejor supo leer esta mesa.'));
}
const draft={};addEventListener('input',e=>{if(/^(custom-|cf|cd|game-mode)/.test(e.target.id))draft[e.target.id]=e.target.value});
function restore(){for(const id in draft){const el=document.getElementById(id);if(el)el.value=draft[id]}if(document.getElementById('game-mode'))toggleCustom()}
let seen;const base=draw;draw=function(){base();polish()};
function polish(){
 const key=s.v+s.p+s.r+s.i,fresh=key!==seen;seen=key;
 const foot=document.createElement('footer');app.querySelectorAll('button[onclick^="room="],button[onclick="reset()"]').forEach(b=>foot.append(b));app.append(foot);
 if(s.v!='setup'&&s.v!='champ')app.insertAdjacentHTML('afterbegin','<div class="track">'+['Practice|Práctica','I','II','III'].map((t,i)=>`<div class="${i<s.p?'done':i==s.p?'now':''}">${i?t:L(t)}</div>`).join('')+'</div>');
 narrate();restore();if(s.p===4)app.querySelector('.track')?.remove();
 if(s.v=='setup'&&fresh)for(let i=0;i<18;i++)app.insertAdjacentHTML('beforeend',`<span class="ember" style="left:${Math.random()*98}vw;animation-delay:-${Math.random()*9}s"></span>`);
 if(s.v=='pass'){const h=app.querySelector('h1');h.insertAdjacentHTML('beforebegin','<div class="seal" aria-hidden="true">✉️</div>');h.insertAdjacentHTML('afterend',`<div class="turn" role="img" aria-label="${s.i+1}/${s.u.length}">${s.u.map((u,i)=>`<i class="${i<=s.i?'on':''}"></i>`).join('')}</div>`)}
 if(s.v=='result')app.querySelectorAll('.bar').forEach((el,i)=>s.res.win.includes(s.res.rows[i][0])&&el.classList.add('win'));
 if(fresh){app.classList.remove('in');void app.offsetWidth;app.classList.add('in');scrollTo(0,0);
  if(s.v=='champ'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let i=0;i<50;i++){const d=document.createElement('span');d.className='drop';d.textContent=['🎉','✨','🎊','⭐'][i%4];d.style.left=Math.random()*95+'vw';d.style.animationDelay=Math.random()*2+'s';document.body.append(d);setTimeout(()=>d.remove(),6000)}}
}
addEventListener('click',()=>{if(!window.lock&&navigator.wakeLock){window.lock=navigator.wakeLock.request('screen').then(w=>w.onrelease=()=>window.lock=null).catch(()=>window.lock=null)}});
draw();
