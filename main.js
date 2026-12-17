/* Interações do portfólio. Depende de art.js (pixel art) e data.js (conteúdo). */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=['I','II','III','IV','V','VI'],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,html=document.documentElement;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}

/* tema dia e noite (muda o céu em pixel art) */
function setTheme(n,save){html.dataset.theme=n?'night':'day';const b=$('#tg');b.textContent=n?'☀':'☾';b.setAttribute('aria-pressed',n);b.title=n?'Amanhecer':'Anoitecer';Art.theme(n);if(save)try{localStorage.theme=n?'night':'day'}catch(e){}}
$('#tg').onclick=()=>{const n=html.dataset.theme!=='night';setTheme(n,1);toast(n?'Anoiteceu. Hora de depurar em paz.':'Amanheceu. Café e commit.')};
setTheme(html.dataset.theme==='night',0);

/* navegação: menu mobile, barra de progresso, seção ativa */
const nav=$('#nav'),mb=$('#mb'),bar=$('#bar'),links=$$('.grp a');let tick=0;
function onScroll(){const y=scrollY,m=html.scrollHeight-innerHeight;nav.classList.toggle('solid',y>60||nav.classList.contains('open'));bar.style.transform=`scaleX(${m>0?y/m:0})`;if(y<200)links.forEach(a=>a.classList.remove('on'))}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;onScroll()})},{passive:true});
function menu(o){nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'✕':'☰';onScroll()}
mb.onclick=()=>menu(!nav.classList.contains('open'));
$$('#mnav a').forEach(a=>a.onclick=()=>menu(false));
/* marcador deslizante do menu: segue o mouse, o teclado e a seção ativa */
let navInd=null;
{const box=$('.grp');
 if(box&&links.length){const sp=document.createElement('span');sp.className='nvi';sp.setAttribute('aria-hidden','true');box.prepend(sp);
  const as=$$('a',box);let active=as.find(a=>a.classList.contains('on'))||null,hov=null,seen=false;
  /* o html tem zoom global: getBoundingClientRect devolve pixels visuais (já reduzidos),
     então convertemos para a escala local do marcador antes de posicionar */
  const zoom=()=>box.currentCSSZoom||(box.offsetWidth?box.getBoundingClientRect().width/box.offsetWidth:1)||1;
  const move=a=>{const b=box.getBoundingClientRect(),r=a.getBoundingClientRect(),k=zoom();sp.style.width=Math.max(0,r.width/k-6).toFixed(2)+'px';sp.style.transform=`translateX(${((r.left-b.left)/k-box.clientLeft+3).toFixed(2)}px)`};
  const show=(a,instant)=>{if(!a){sp.style.opacity='0';seen=false;return}if(instant||!seen){sp.classList.add('snap');move(a);void sp.offsetWidth;sp.classList.remove('snap')}else move(a);seen=true;sp.style.opacity='1'};
  as.forEach(a=>{a.addEventListener('pointerenter',()=>{hov=a;show(a)});a.addEventListener('focus',()=>{hov=a;show(a)});a.addEventListener('blur',()=>{hov=null;show(active)})});
  box.addEventListener('pointerleave',()=>{hov=null;show(active)});
  let rz;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>show(hov||active,true))});
  navInd={sync(instant){active=as.find(a=>a.classList.contains('on'))||null;show(hov||active,instant)}};
 }}
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id));if(navInd)navInd.sync()}}),{rootMargin:'-45% 0px -50% 0px'});
['plataforma','trajetoria','projetos','stack','contato'].forEach(id=>spy.observe(document.getElementById(id)));
if(navInd)navInd.sync(1);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>navInd&&navInd.sync(1));
onScroll();

/* aparecer ao rolar */
const rv=reduce?()=>{}:(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});return el=>{el.classList.add('rv');io.observe(el)}})();
$$('.frame,.cols,.prf,.work,.stats,.tl li,.flt,.cd,.game,.bez').forEach(rv);
$$('.tl li').forEach((el,i)=>el.style.transitionDelay=(i*70)+'ms');

/* parallax do céu */
if(!reduce&&matchMedia('(pointer:fine)').matches){const hc=$('#c-hero'),hs=$('#c-steam'),hb=$('#c-birds'),hk=$('#c-sky'),ta=$('#c-trees-a'),tb=$('#c-trees-b'),tc=$('#c-trees-c');$('.hero').addEventListener('pointermove',e=>{const t=`translate3d(${(e.clientX/innerWidth-.5)*-14}px,${(e.clientY/innerHeight-.5)*-8}px,0) scale(1.05)`;hc.style.transform=t;if(hs)hs.style.transform=t;if(hb)hb.style.transform=t;if(hk)hk.style.transform=t;[ta,tb,tc].forEach(c=>{if(c)c.style.transform=t})})}

/* janela de detalhes do projeto */
const DL=$('#dlg');let cur=0;
function openP(i){const was=DL.open;cur=(i+P.length)%P.length;const p=P[cur];$('#ds').textContent='Projeto '+RM[cur];$('#dt').textContent=p.full;$('#dd').textContent=p.d;$('#dg2').innerHTML=p.g.map(x=>`<span>${x}</span>`).join('');const n=$('#dnum'),s=$('#dst'),cvL=$('#c-dlg');if(n)n.textContent=RM[cur];if(s){s.textContent=p.live?'Em produção':'Projeto de portfólio';s.classList.toggle('live',!!p.live)}if(cvL){mini('c-dlg',p.art,2);cvL.setAttribute('aria-label','Ilustração do projeto '+p.t)}if(!was)DL.showModal();else if(!reduce){const b=$('.bkp');b.classList.remove('turn');void b.offsetWidth;b.classList.add('turn')}}
$('#dx').onclick=()=>DL.close();$('#dp0').onclick=()=>openP(cur-1);$('#dp1').onclick=()=>openP(cur+1);
DL.addEventListener('click',e=>{if(e.target===DL)DL.close()});
DL.addEventListener('close',()=>{const b=$('.bkp');if(b)b.classList.remove('turn')});
DL.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')openP(cur-1);if(e.key==='ArrowRight')openP(cur+1)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)openP(+b.dataset.p)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.bk article')){e.preventDefault();openP(+e.target.closest('[data-p]').dataset.p)}});

/* portfólio: cards com filtro */
const BK=$('#books'),FL=[['all','Todos'],['java','Java'],['spring','Spring Boot'],['node','Node.js'],['react','React'],['csharp','C# .NET'],['sql','SQL']];
BK.innerHTML=P.map((p,i)=>`<div class="bk" data-p="${i}" data-k="${p.k.join(' ')}"><article tabindex="0" role="button" aria-label="Ver detalhes de ${p.t}"><h3>Projeto ${i+1}<br>${p.t}</h3><div class="lb">Projeto ${RM[i]}${p.live?' · em produção':''}</div><canvas id="c${i+1}" aria-hidden="true"></canvas><div class="ft"><span>${p.f}</span><span>ver detalhes</span></div></article><span class="rd">Ver detalhes (${RM[i]}) &rarr;</span></div>`).join('');
P.forEach((p,i)=>mini('c'+(i+1),p.art));
$$('.bk').forEach((b,i)=>{b.style.transitionDelay=(i%3)*80+'ms';rv(b)});
function layout(f,animate){let n=0;$$('.bk').forEach(b=>{const ok=f==='all'||b.dataset.k.split(' ').includes(f);b.hidden=!ok;b.classList.remove('s2','s3');if(ok){if(n%3===1)b.classList.add('s3');if(n%2===1)b.classList.add('s2');n++}});$('#fcnt').textContent=n+(n===1?' projeto':' projetos');if(animate&&!reduce){let v=0;$$('.bk').forEach(b=>{if(b.hidden)return;b.classList.remove('pop');b.style.animationDelay=(v++%3)*45+'ms';void b.offsetWidth;b.classList.add('pop')})}}
const FB=$('#flt');FB.innerHTML=FL.map(([k,l],i)=>`<button data-f="${k}" aria-pressed="${i===0}">${l}</button>`).join('');
FB.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',FB).forEach(x=>x.setAttribute('aria-pressed',x===b));layout(b.dataset.f,1)};
layout('all');

/* diagrama + conversa (respostas pré-escritas) */
const MS=$('#msgs'),QS=$('#qs'),nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function say(h,who){const d=document.createElement('div');d.className=who;if(who==='u')d.textContent=h;else d.innerHTML=h;MS.appendChild(d);while(MS.children.length>40)MS.firstChild.remove();MS.scrollTop=MS.scrollHeight;return d}
function ask(q,a){say(q,'u');const t=say('<span class="dots"><i></i><i></i><i></i></span>','a');setTimeout(()=>{t.innerHTML=a;MS.scrollTop=MS.scrollHeight},reduce?0:650)}
function techAns(k){const T=TECH[k],ps=P.map((p,i)=>[p,i]).filter(([p])=>p.k.includes(k));return T.a+(ps.length?`<div class="lks">${ps.map(([p,i])=>`<button class="lk" data-p="${i}">${p.t}</button>`).join('')}</div>`:'')}
function answer(txt){const t=nz(txt);for(const k in TECH)if(TECH[k].m.some(m=>t.includes(m)))return techAns(k);const f=FAQ.find(f=>f.k.some(m=>t.includes(m)));return f?f.a:FALL}
say('Oi! Eu sou o Pedro. Clique em uma tecnologia do diagrama ou escolha uma pergunta abaixo. As respostas são textos que eu mesmo escrevi.','a');
say('<button class="ag" data-p="0"><b>HelpDesk</b><span>Node.js, Fastify e PostgreSQL</span><em class="st d">Em produção</em></button>','a');
QS.innerHTML=FAQ.map((f,i)=>`<button data-q="${i}">${f.q}</button>`).join('');
QS.onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=FAQ[+b.dataset.q];b.classList.add('used');ask(f.q,f.a)};
$('#qf').onsubmit=e=>{e.preventDefault();const i=$('#qi'),v=i.value.trim();if(!v)return;i.value='';ask(v,answer(v))};
(()=>{const s=$('#dg'),cx=300,cy=240,R=165,N=[['Java','java'],['Spring Boot','spring'],['Node.js','node'],['React','react'],['C# .NET','csharp'],['SQL','sql'],['JWT','jwt'],['Git','git']];
const Q=N.map(([l,k],i)=>{const a=(-90+i*45)*Math.PI/180;return[l,k,cx+Math.cos(a)*R,cy+Math.sin(a)*R]});
let h=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d9d9d3" stroke-dasharray="3 4"/>`;
Q.forEach(p=>h+=`<line class="ln" data-k="${p[1]}" x1="${cx}" y1="${cy}" x2="${p[2]}" y2="${p[3]}" stroke="#d3d3cc" stroke-dasharray="3 4"/>`);
Q.forEach(p=>h+=`<g class="nd" data-k="${p[1]}" tabindex="0" role="button" aria-label="Perguntar onde uso ${p[0]}"><rect x="${p[2]-36}" y="${p[3]-16}" width="72" height="32" rx="8"/><text x="${p[2]}" y="${p[3]+4}" text-anchor="middle">${p[0]}</text></g>`);
h+=`<text x="${cx}" y="${cy-28}" text-anchor="middle" font-size="20">🌻</text><g class="nd me" data-f="1" tabindex="0" role="button" aria-label="Perguntar sobre experiência real"><rect x="${cx-40}" y="${cy-18}" width="80" height="36" rx="7"/><text class="ct" x="${cx}" y="${cy+5}" text-anchor="middle">Pedro Paulo</text></g>`;
s.innerHTML=h;
function pick(g){const k=g.dataset.k;$$('.nd,.ln',s).forEach(e=>e.classList.toggle('on',!!k&&e.dataset.k===k));if(k)ask('Onde você usa '+TECH[k].l+'?',techAns(k));else{const f=FAQ[+g.dataset.f];ask(f.q,f.a)}}
s.addEventListener('click',e=>{const g=e.target.closest('.nd');if(g)pick(g)});
s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest('.nd');if(g){e.preventDefault();pick(g)}}})})();

/* seção azul: abas e chips filtram os projetos */
const GRP=[['java','spring'],['react'],['node','csharp','sql']],CH=[['java','Java'],['spring','Spring'],['node','Node.js'],['react','React'],['csharp','C#'],['sql','SQL']],TB=$$('#bt button'),DP=$('#dp'),LST=$('#lst');
DP.innerHTML=CH.map(([k,l])=>`<button data-c="${k}" aria-pressed="false">${l}</button>`).join('');
function stack(keys,gi){TB.forEach((b,i)=>b.setAttribute('aria-selected',i===gi));$$('button',DP).forEach(b=>b.setAttribute('aria-pressed',keys.includes(b.dataset.c)));
 LST.innerHTML=P.map((p,i)=>[p,i]).filter(([p])=>keys.some(k=>p.k.includes(k))).slice(0,4).map(([p,i])=>`<button class="it" data-p="${i}"><span class="st ${p.live?'d':'q'}">${p.live?'Em produção':'Projeto'}</span><div class="t"><span>${p.t}</span><small>${p.f}</small></div></button>`).join('')}
TB.forEach((b,i)=>b.onclick=()=>stack(GRP[i],i));
DP.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.c,gi=GRP.findIndex(g=>g.includes(k)),on=$$('button[aria-pressed=true]',DP);on.length===1&&on[0]===b?stack(GRP[gi],gi):stack([k],gi)};
stack(GRP[0],0);

/* caça-palavras jogável */
const G=$('#grid'),found=new Set();let st=null;
function build(){st=null;G.innerHTML=ROWS.map((t,r)=>`<div>${[...t].map((ch,c)=>`<span data-r="${r}" data-c="${c}" aria-hidden="true">${ch}</span>`).join('')}</div>`).join('');found.clear();$('#wl').innerHTML=WORDS.map(w=>`<li><button data-w="${w.w}" title="Revelar no jogo">${w.w}</button></li>`).join('');upd('Arraste o mouse (ou o dedo) sobre as letras de uma linha para achar as tecnologias que uso.')}
const cells=(r,a,b)=>$$('span',G.children[r]).slice(Math.min(a,b),Math.max(a,b)+1);
function upd(msg){$('#gcnt').textContent=found.size+'/'+WORDS.length;$$('#wl button').forEach(b=>b.classList.toggle('done',found.has(b.dataset.w)));$('#gcap').textContent=msg}
function mark(w){if(found.has(w.w))return;found.add(w.w);const c=cells(w.r,w.c,w.c+w.w.length-1);c.forEach(x=>x.classList.add('f'));c[0].classList.add('fs');c[c.length-1].classList.add('fe');
 const all=found.size===WORDS.length;upd(w.i+(all?' Achou tudo? Parabéns!':''));if(all)toast('Caça-palavras completo!')}
function paint(){$$('span.sel',G).forEach(x=>x.classList.remove('sel'));if(st)cells(st.r,st.a,st.b).forEach(x=>x.classList.add('sel'))}
G.addEventListener('pointerdown',e=>{const s=e.target.closest('span');if(!s)return;st={r:+s.dataset.r,a:+s.dataset.c,b:+s.dataset.c};G.setPointerCapture(e.pointerId);paint()});
/* a coluna é calculada pela posição do ponteiro: durante o pointer capture
   o elementFromPoint() do Chromium devolve sempre a célula inicial. */
G.addEventListener('pointermove',e=>{if(!st)return;const row=G.children[st.r];if(!row||!row.children.length)return;const b=row.getBoundingClientRect();if(!b.width)return;if(e.clientY<b.top-24||e.clientY>b.bottom+24)return;let c=Math.floor((e.clientX-b.left)/(b.width/row.children.length));c=Math.max(0,Math.min(row.children.length-1,c));if(c!==st.b){st.b=c;paint()}});
const end=()=>{if(!st)return;const lo=Math.min(st.a,st.b),n=Math.abs(st.a-st.b)+1,w=WORDS.find(x=>x.r===st.r&&x.c===lo&&x.w.length===n);st=null;paint();if(w)found.has(w.w)?upd(w.i):mark(w);else upd('Essa sequência não é uma das palavras. Tente de novo.')};
G.addEventListener('pointerup',end);G.addEventListener('pointercancel',()=>{st=null;paint()});
$('#wl').onclick=e=>{const b=e.target.closest('button');if(b)mark(WORDS.find(w=>w.w===b.dataset.w))};
$('#ghint').onclick=()=>{const w=WORDS.filter(x=>!found.has(x.w));if(!w.length)return upd('Você já achou todas.');const x=w[Math.random()*w.length|0],c=cells(x.r,x.c,x.c+x.w.length-1);c.forEach(s=>s.classList.add('hint'));setTimeout(()=>c.forEach(s=>s.classList.remove('hint')),1600);upd('Dica: olhe a linha '+(x.r+1)+', começando na coluna '+(x.c+1)+'.')};
$('#grst').onclick=build;build();

/* contato: copiar e-mail */
$('#cp').onclick=async()=>{const b=$('#cp'),t=b.textContent,m=$('a[href^="mailto:"]').getAttribute('href').slice(7);try{await navigator.clipboard.writeText(m);b.textContent='Copiado ✓';b.classList.add('ok');toast('E-mail copiado. Aguardo sua mensagem!');setTimeout(()=>{b.textContent=t;b.classList.remove('ok')},1600)}catch(e){toast(m)}};

/* microinterações: ripple nos botões, inclinação dos livrinhos e giro do tema */
if(!reduce){
  document.addEventListener('pointerdown',e=>{
    const t=e.target.closest('button,.pill,.white,.glass,.dark,.sc,.bk article');
    if(!t||t.disabled)return;
    const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
    s.className='ripple';
    s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    t.classList.add('rip-host');t.appendChild(s);s.addEventListener('animationend',()=>s.remove());
  },{passive:true});
  if(matchMedia('(pointer:fine)').matches)$$('.bk article').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--mx',(x*100).toFixed(1)+'%');card.style.setProperty('--my',(y*100).toFixed(1)+'%');card.style.transform=`perspective(800px) rotateX(${((.5-y)*7).toFixed(2)}deg) rotateY(${((x-.5)*9).toFixed(2)}deg) translateY(-4px)`});
    card.addEventListener('pointerleave',()=>{card.style.transform='';card.style.removeProperty('--mx');card.style.removeProperty('--my')});
  });
}
$('#tg').addEventListener('click',()=>{if(reduce)return;const b=$('#tg');b.classList.remove('spin');void b.offsetWidth;b.classList.add('spin')});
})();
