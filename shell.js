let ui='home',step=1,quick=false,last,install,waiting;
const prefs={big:false,calm:false,sound:false,script:true};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('gathering-prefs')))}catch(e){}
const T=(en,es)=>room=='es'?es:en, $=id=>document.getElementById(id);
const B=(label,act,c='')=>`<button class="${c}" onclick="${act}">${label}</button>`;
function beep(f,t=0,d=.12){if(!prefs.sound)return;const a=beep.c||(beep.c=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(.15,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+d);o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+d)}
function open_(html){dlg.innerHTML=html+B(T('Close','Cerrar'),'dlg.close()','q');dlg.open||dlg.showModal()}
function rules(){open_(`<h2>${T('How to play','Cómo jugar')}</h2><ol><li>${T('Read the scene aloud and talk. Promises need not be kept.','Leed la escena y debatid. Las promesas no obligan.')}</li><li>${T('Pass the device. Each player or team picks a card in secret.','Pasad el móvil. Cada jugador o equipo elige en secreto.')}</li><li>${T('The most chosen card survives, ties included. Everyone else is exiled until the next chapter.','Sobrevive la carta más elegida, incluidos los empates. El resto va al exilio hasta el próximo capítulo.')}</li><li>${T('The winning card rests for one round.','La carta ganadora descansa una ronda.')}</li><li>${T('Exiles predict the winner. 1 point for surviving or predicting, 3 for lasting a chapter.','Los exiliados predicen. 1 punto por sobrevivir o acertar, 3 por aguantar un capítulo.')}</li></ol>`)}
function settings(){const row=(k,en,es)=>B(`${T(en,es)}: ${prefs[k]?T('On','Sí'):'No'}`,`toggle('${k}')`,'q');
 open_(`<h2>${T('Settings','Ajustes')}</h2>`+row('big','Larger text','Texto grande')+row('calm','Reduce motion','Menos animación')+row('sound','Sound','Sonido')+row('script','Host script','Guion del presentador')+B(T('Share the game','Compartir el juego'),'share()','q')+(install?B(T('Install app','Instalar app'),'install.prompt()'):`<p>${T('To install: use your browser menu, then “Add to Home Screen”.','Para instalar: en el menú del navegador, “Añadir a pantalla de inicio”.')}</p>`))}
function apply(){document.documentElement.classList.toggle('big-text',prefs.big);document.body.classList.toggle('calm',prefs.calm);document.body.classList.toggle('nosay',!prefs.script)}
function toggle(k){prefs[k]=!prefs[k];try{localStorage.setItem('gathering-prefs',JSON.stringify(prefs))}catch(e){}apply();beep(660);settings()}
function share(text){const d={title:'The Gathering',text:text||T('Play The Gathering with us!','¡Juega a The Gathering!'),url:location.href.split('#')[0]};
 if(navigator.share)navigator.share(d).catch(()=>{});else navigator.clipboard?.writeText(d.text+' '+d.url).then(()=>open_(`<p>${T('Copied to clipboard.','Copiado al portapapeles.')}</p>`))}
function home(){ui='home';dlg.close();draw()}
function play(isNew){if(isNew){const v=s.v;if(v!='setup'){reset();if(s.v!='setup')return}step=1}ui='play';draw()}
function toStep(n){step=n;draw();scrollTo(0,0)}
function lang_(){room=room=='en'?'es':'en';draw()}
function pack(save){const ids=[...document.querySelectorAll('#custom-fields input')].map(e=>e.id);
 try{if(save){localStorage.setItem('gathering-pack',JSON.stringify(Object.fromEntries(ids.map(i=>[i,$(i).value]))))}else{Object.assign(draft,JSON.parse(localStorage.getItem('gathering-pack')));restore()}beep(880)}catch(e){}}
function startGame(){quick=$('length')?.value=='quick';startSelectedGame();if(s.v!='setup'){s.quick=quick;draw()}}
function setup(){
 const [players,mode]=app.querySelectorAll('.panel');players.classList.add('players');mode.classList.add('mode');
 const start=app.querySelector('button[onclick="startSelectedGame()"]');
 players.insertAdjacentHTML('beforebegin',`<p class="steps">${T('Step','Paso')} ${step}/2: ${step==1?T('Who is playing?','¿Quién juega?'):T('Choose your game','Elegid la partida')}</p>`);
 if(s.u.length<2){step=1;app.dataset.step=1}
 else if(step==1)players.insertAdjacentHTML('afterend',B(T('Next','Siguiente'),'toStep(2)'));
 mode.insertAdjacentHTML('afterbegin',`<select id="length" style="width:100%;margin-bottom:10px"><option value="full">${T('Full game: 3 chapters','Partida completa: 3 capítulos')}</option><option value="quick">${T('Quick game: 1 chapter','Partida rápida: 1 capítulo')}</option></select>`);
 $('custom-fields').insertAdjacentHTML('beforeend',B(T('Save this pack','Guardar este paquete'),'pack(true)','q')+B(T('Load saved pack','Cargar paquete guardado'),'pack()','q'));
 if(start){start.classList.add('start');start.setAttribute('onclick','startGame()');start.insertAdjacentHTML('afterend',step==2?B(T('Back','Atrás'),'toStep(1)','q'):'')}
}
const drawGame=draw;
draw=function(){
 drawGame();apply();
 bar.innerHTML=(ui=='home'?'<span style="margin-right:auto"></span>':B(T('Home','Inicio'),'home()','q'))+B(T('Rules','Reglas'),'rules()','q')+B(room=='en'?'ES':'EN','lang_()','q')+B(T('Settings','Ajustes'),'settings()','q');
 app.dataset.l=room;delete app.dataset.step;
 if(ui=='home'){app.innerHTML=`<div class="home"><div class="fan" aria-hidden="true">${I[1].map((x,i)=>`<b class="c${i}">${x}</b>`).join('')}</div><h1>The<br>Gathering</h1><p>${T('Talk. Bluff. Survive the crowd.','Habla. Engaña. Sobrevive.')}</p>${s.v!='setup'?B(T('Continue game','Continuar partida'),'play()')+B(T('New game','Nueva partida'),'play(true)','q'):B(T('New game','Nueva partida'),'play(true)')}${B(T('How to play','Cómo jugar'),'rules()','q')}${waiting?B(T('Update available: tap to install','Actualización disponible'),"waiting.postMessage('update')",'q'):''}</div>`;return}
 if(s.v=='setup'){app.dataset.step=step;setup()}
 const key=s.v+s.p+s.r,fresh=key!=last;last=key;
 app.classList.toggle('stage',s.v=='result');
 if(fresh&&s.v=='result'){[0,.25,.5,.75,1,1.2,1.4].forEach(t=>beep(140,t));beep(523,1.6,.5)}
 if(s.v=='end'&&s.quick&&s.p==1){const b=app.querySelector('button[onclick="phase(2)"]');if(b){b.previousElementSibling.remove();b.textContent=T('Crown the champion','Coronar al campeón');b.setAttribute('onclick',"go('champ')")}}
 if(s.v=='champ')app.insertAdjacentHTML('beforeend',B(T('Share the scoreboard','Compartir resultados'),`share([...app.querySelectorAll('ol li')].map(l=>l.textContent).join(', '))`)+B(T('Play again','Jugar otra vez'),'play(true)','q'));
};
addEventListener('click',e=>{if(e.target.closest('.say small'))toggle_script();else if(e.target.closest('button'))beep(440,0,.05)});
function toggle_script(){prefs.script=!prefs.script;apply()}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
if('serviceWorker'in navigator){const had=navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>{const ready=()=>{if(r.waiting&&had){waiting=r.waiting;if(ui=='home')draw()}};ready();r.onupdatefound=()=>r.installing.addEventListener('statechange',ready)}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>had&&location.reload())}
draw();
