/* Pixel art desenhada em canvas (sem imagens externas). */

/* ===== utilitários de pixel art ===== */
const RN=s=>()=>(s=s*16807%2147483647)/2147483647;
function cv(id,w,h){const c=document.getElementById(id);c.width=w;c.height=h;return c.getContext('2d')}
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x|0,y|0,Math.max(1,w|0),Math.max(1,h|0))}
function blob(g,cx,cy,rx,ry,cols,r,j=.3){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){if(x*x/(rx*rx)+y*y/(ry*ry)<=1+(r()-.5)*j){const t=((y/ry+1)/2)*cols.length+(r()-.5)*1.2;px(g,cx+x,cy+y,1,1,cols[Math.max(0,Math.min(cols.length-1,t|0))])}}}
function sky(g,w,h,a,b,steps=9){for(let i=0;i<steps;i++){const t=i/(steps-1),m=n=>Math.round(a[n]+(b[n]-a[n])*t);px(g,0,i*h/steps,w,h/steps+1,`rgb(${m(0)},${m(1)},${m(2)})`)}}
let CL=['#fff','#eaf7ff','#c3e5fb','#92cdf3'],GR=['#8be05a','#55b83c','#34913a','#206b2e'],DG=['#3e9c3a','#2b7a31','#1f5f2a','#164a22'];
const PAL=[[CL,GR,DG],[['#8aa0d0','#6a83b8','#4f6899','#3a4f7c'],['#4a8a5a','#3a7048','#2c5a3a','#1f4530'],['#2f6a44','#245a38','#1b482d','#133622']]];
function setPal(n){[CL,GR,DG]=PAL[n?1:0]}
function cloud(g,x,y,rx,ry,r){blob(g,x,y,rx,ry,CL,r);blob(g,x-rx*.5,y+ry*.2,rx*.55,ry*.7,CL,r);blob(g,x+rx*.55,y+ry*.15,rx*.5,ry*.65,CL,r)}

/* ===== hero (render 2x: 960x540) ===== */
/* a cena é dividida em camadas: céu (nuvens animadas), mundo e copas das árvores (animadas) */
const CLOUDS=[[270,56,72,34],[156,136,60,20],[40,116,44,16],[396,60,44,22],[300,142,56,18],[120,82,36,12],[446,132,40,14]];
const TREE_CLUMPS=[
 [84,112,44,28,'GR',100,'GR0',0],[54,128,24,16,'DG',32,'GR1',0],[116,126,24,16,'DG',32,'GR1',0],
 [22,144,22,16,'GR',36,'GR0',1],
 [410,20,68,40,'DG',150,'GR1',2],[464,60,44,52,'DG',130,'GR1',2],[340,14,52,28,'DG',84,'GR1',2],
 [380,84,40,28,'DG',58,'GR1',2],[430,130,48,28,'DG',58,'GR1',2],
 [430,24,32,18,'GR',64,'GR0',2],[380,8,28,16,'GR',42,'GR0',2],[472,100,20,24,'GR',34,'GR0',2],[356,34,24,14,'GR',26,'GR0',2]
];
function drawHero(N,part,target){
 part=part||'world';
 const S=2,W=480,H=270,CW=W*S,CH=H*S;
 const canvas=target||document.getElementById(part==='sky'?'c-sky':'c-hero');
 canvas.width=CW;canvas.height=CH;
 const g=canvas.getContext('2d'),r=RN(7),sky=part==='sky',world=part==='world';
 const R=(a,b)=>a+r()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
 // tudo é desenhado em coordenadas de 480x270 e multiplicado por S: mesma cena, o dobro de pixels.
 const Q=(x,y,w,h,c)=>px(g,x*S,y*S,w*S,h*S,c);
 const B=(x,y,rx,ry,c,j)=>blob(g,x*S,y*S,Math.max(1,Math.round(rx*S)),Math.max(1,Math.round(ry*S)),c,r,j);
 // folhagem: massa + tufos de luz em cima + sombra embaixo + brilho opcional
 const lf=(x,y,rx,ry,cols,n,hi)=>{B(x,y,rx,ry,cols);
  for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*.95,qx=x+Math.cos(a)*rx*d,qy=y+Math.sin(a)*ry*d;
   Q(qx,qy,R(.8,2.2),R(.6,1.4),qy<y-ry*.15?cols[0]:qy>y+ry*.3?cols[cols.length-1]:cols[1])}
  if(hi)for(let i=0;i<n*.45;i++){const a=r()*6.283,d=Math.sqrt(r())*.85;Q(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d*.9,R(.6,1.5),R(.5,1),hi)}};

 if(sky){
 // céu: 56 faixas com serrilhado de 1px entre elas
 const sk=N?[[8,16,46],[44,76,140]]:[[27,140,238],[116,200,248]],nb=56,bh=194*S/nb,cs=[];
 for(let i=0;i<nb;i++){const t=i/(nb-1),f=k=>Math.round(sk[0][k]+(sk[1][k]-sk[0][k])*t);cs[i]=`rgb(${f(0)},${f(1)},${f(2)})`;px(g,0,Math.floor(i*bh),CW,Math.ceil(bh)+1,cs[i])}
 for(let i=1;i<nb;i++){const y=Math.round(i*bh)-1;for(let x=(i*5)%3;x<CW;x+=3)px(g,x,y,1,1,cs[i])}

 // noite: estrelas, lua e crateras
 if(N){const q=RN(99);for(let i=0;i<620;i++){const x=q()*CW|0,y=q()*310|0,c=q();
   px(g,x,y,1,1,c>.9?'#fff':c>.7?'#cfe0ff':'#9db8ff');
   if(c>.972){px(g,x-2,y,5,1,'#fff');px(g,x,y-2,1,5,'#fff');px(g,x-1,y-1,1,1,'#e6efff')}}
  B(116,44,13,13,['#fffbe0','#efe9b8','#d9d29a'],.1);
  const qq=RN(21);for(let i=0;i<30;i++){const a=qq()*6.283,d=Math.sqrt(qq())*11;px(g,(116+Math.cos(a)*d)*S,(44+Math.sin(a)*d)*S,2,2,qq()>.5?'#cfc78a':'#e6dda8')}}

 }

 if(world){
 // cidade: silhuetas ao fundo, prédios e torre
 const bc=N?['#31456e','#3d5688','#283a5e']:['#6b93c4','#86a9d3','#4a77ac'];
 for(let x=34;x<330;x+=9){const h=8+r()*26|0;Q(x,176-h,7,h+10,N?'#22335a':'#a9c6e6')}
 for(let x=66;x<290;x+=12){const h=14+r()*44|0,w=11,c=bc[r()*3|0];
  Q(x,182-h,w,h+6,c);Q(x,182-h,w,1.5,N?'#5a74a8':'#cfe6f7');
  if(r()>.68)Q(x+2.5,182-h-2,6,2,bc[2]);
  if(r()>.84){Q(x+8.5,182-h-5,.7,5,bc[2]);Q(x+8.2,182-h-6,.7,.7,N?'#ff5a5a':'#e84a4a')}
  for(let k=3;k<h-2;k+=4)for(let m=1.5;m<w-1.5;m+=3){if(r()>.32){const lit=N&&r()>.55;Q(x+m,182-h+k,1.2,1.4,lit?(r()>.5?'#ffd966':'#ffbe55'):(N?'#4a5f8c':'#d6ecfd'))}}}
 const tc=N?'#8fa3c8':'#a8b4c0',td=N?'#6a7ea6':'#7f8c99';
 Q(180,120,14,64,tc);Q(182,100,10,22,tc);Q(184,84,6,18,tc);Q(186,70,2,16,td);Q(186,58,1,14,td);Q(190,120,4,64,td);
 [150,164,130].forEach(y=>Q(178,y,18,2,td));Q(182,108,10,2,td);
 for(let y=126;y<176;y+=6)Q(183,y,3,2,N?'#ffd966':'#d6ecfd');Q(188.7,120,1.5,56,td);
 if(N)Q(185.4,52.6,2.2,2.2,'#ff5a5a');
 for(let x=0;x<300;x+=9)lf(x,182,10,9,DG,6);

 // chão em faixas finas + textura + capim
 const gy=184*S;
 for(let y=gy;y<CH;y+=2){const t=(y-gy)/(CH-gy);px(g,0,y,CW,2,GR[cl((t*2.9)|0,0,3)])}
 for(let i=0;i<90000;i++){const x=r()*CW|0,y=gy+(r()*(CH-gy)|0),t=(y-gy)/(CH-gy);px(g,x,y,1,1,GR[cl((t*2.9+(r()-.5)*1.8)|0,0,3)])}
 for(let i=0;i<3400;i++){const x=R(0,W),y=R(186,270),h=R(1,3.6);Q(x,y-h,.5,h,GR[0]);Q(x+.5,y-h+.4,.5,h-.6,GR[1])}

 // caminho de terra com pedrinhas
 const pc=N?['#8a7660','#74624e','#5a4a3a','#a08a70']:['#d8b78a','#c39a6a','#a98258','#ecd2a6'];
 for(let x=0;x<230;x+=.5){const yc=218-x*.16+Math.sin(x/17)*2,w=17-x*.05;Q(x,yc-.5,.5,.5,pc[2]);for(let k=0;k<w;k+=.5)Q(x,yc+k,.5,.5,r()>.3?pc[0]:pc[1])}
 for(let i=0;i<420;i++){const x=R(0,226),yc=218-x*.16+Math.sin(x/17)*2,w=17-x*.05;Q(x,R(yc,yc+w),.5,.5,r()>.5?pc[3]:pc[2])}
 for(let i=0;i<24;i++)lf(R(0,236),R(248,270),R(9,18),6,[GR[1],GR[2],GR[3]],4);

 // flores do campo
 for(let i=0;i<120;i++){const x=R(395,475),y=R(212,262),c=['#e84a4a','#f7a8c8','#fff','#8fd1f7'][r()*4|0];
  Q(x,y+.7,.5,2.6,'#3a8a3a');Q(x-.5,y,2,.5,c);Q(x,y-.7,.5,2,c);Q(x,y,.5,.5,'#f7d23a')}

 // banco de madeira
 Q(84,169,26,2,'#6e4a5e');Q(84,171,26,2,'#5a3d4d');Q(86,173,22,1,'#8a6478');
 Q(86,174,2,10,'#3a2a33');Q(106,174,2,10,'#3a2a33');Q(84,184,26,1,'#0004');
 for(let i=0;i<5;i++)Q(85+i*4.6,169,.5,3,'#00000022');

 // árvores da esquerda
 Q(80,128,8,64,'#6b4a2b');Q(85,128,3,64,'#4b321c');
 for(let i=0;i<90;i++){const y=R(130,192);Q(80+R(0,8),y,.5,R(1,3),r()>.5?'#7d5a36':'#3a2716')}
 Q(18,156,6,36,'#6b4a2b');

 // árvore grande da direita
 for(let y=0;y<212;y+=.5){const fl=Math.max(0,y-188)*.7,x0=412-y*.08-fl,x1=468-y*.14+fl*.6;
  for(let x=x0;x<x1;x+=.5){const e=(x-x0)|0,f=r();Q(x,y,.5,.5,f>.93?'#8a6238':(e%7<2||x1-x<4)?'#4b321c':e%5===0?'#8a6238':'#6b4a2b')}}

 // laptop e sombra
 B(352,248,76,9,N?['#1b3a2a','#14301f']:['#2a6b2a','#1f5a22'],.1);
 Q(304,150,96,66,'#171a20');Q(305,151,94,63,'#303640');Q(306,152,92,62,'#171a20');
 Q(304,150,96,1,'#59616b');Q(304,151,1,64,'#3b424c');Q(399,151,1,64,'#11151a');
 Q(307,153,90,60,'#1e1e1e');Q(305,215,94,1,'#434a54');
 Q(351,151,1,1,'#101216');Q(353,151,.5,.5,'#58616c');

 // barra superior da IDE e abas
 Q(307,153,90,5,'#252526');
 Q(309,154,2,2,'#f16b63');Q(312,154,2,2,'#e5bd4f');Q(315,154,2,2,'#62b96b');
 Q(320,155,17,1,'#d4d4d4');Q(339,155,12,1,'#858585');Q(387,155,2,1,'#858585');
 Q(307,158,90,5,'#2d2d30');Q(308,158,18,1,'#2b8fee');
 Q(310,160,12,1,'#d4d4d4');Q(329,160,14,1,'#858585');Q(348,160,14,1,'#858585');

 // explorador de arquivos
 Q(307,163,14,30,'#252526');Q(320,163,1,30,'#383838');
 Q(309,165,8,1,'#c8c8c8');
 Q(309,168,1,1,'#dcb67a');Q(312,168,6,1,'#b7b7b7');
 Q(311,172,1,1,'#8a8a8a');Q(314,172,5,1,'#8a8a8a');
 Q(309,176,1,1,'#dcb67a');Q(312,176,7,1,'#b7b7b7');
 Q(311,180,1,1,'#8a8a8a');Q(314,180,5,1,'#8a8a8a');
 Q(309,184,1,1,'#dcb67a');Q(312,184,6,1,'#b7b7b7');
 Q(311,188,1,1,'#8a8a8a');Q(314,188,5,1,'#8a8a8a');

 // editor com numeração, sintaxe colorida e minimapa
 Q(321,163,76,30,'#1e1e1e');
 for(let i=0;i<7;i++)Q(323,165+i*4,2,1,'#858585');
 Q(327,165,20,1,'#6a9955');
 Q(327,169,8,1,'#c586c0');Q(337,169,20,1,'#9cdcfe');Q(360,169,12,1,'#dcdcaa');
 Q(329,173,12,1,'#9cdcfe');Q(343,173,18,1,'#ce9178');
 Q(329,177,7,1,'#c586c0');Q(338,177,21,1,'#dcdcaa');Q(362,177,13,1,'#d4d4d4');
 Q(331,181,17,1,'#9cdcfe');Q(350,181,13,1,'#ce9178');
 Q(329,185,10,1,'#c586c0');Q(341,185,23,1,'#d4d4d4');
 Q(327,189,13,1,'#6a9955');Q(342,189,19,1,'#858585');
 Q(383,164,11,27,'#181818');
 for(let i=0;i<14;i++){const y=165+i*1.7,w=3+r()*7;Q(384,y,w,.5,i%3?'#747474':'#9cdcfe')}
 Q(383,172,11,7,'#ffffff18');Q(392,164,1,27,'#383838');

 // terminal e barra de status
 Q(307,193,90,16,'#181818');Q(307,193,90,1,'#383838');
 Q(307,194,90,4,'#252526');Q(310,196,14,1,'#d4d4d4');Q(327,196,10,1,'#9cdcfe');
 Q(310,200,5,1,'#6a9955');Q(317,200,21,1,'#ce9178');
 Q(310,204,9,1,'#9cdcfe');Q(321,204,17,1,'#d4d4d4');
 Q(307,209,90,4,'#2b8fee');Q(310,210,12,1,'#fff');Q(380,210,12,1,'#dbeafe');

 // dobradiça e acabamento da base
 Q(300,216,104,4,'#1a1d22');Q(300,216,104,1,'#3a4048');
 Q(301,218,102,1,'#252a31');Q(306,218,2,1,'#747b84');Q(396,218,2,1,'#747b84');
 for(let i=0;i<72;i+=.5)Q(300-i*.35,220+i*.5,104+i*.275,.5,i<2?'#d4d9df':i<64?'#b2b8c0':i<68?'#8a9099':'#6a7078');
 for(let i=0;i<72;i+=1){const y=220+i*.5;Q(300-i*.35,y,.5,.5,'#858c96');Q(404+i*.275,y,.5,.5,'#707780')}

 // teclado em perspectiva, com capas e marcas de cada tecla
 for(let kr=0;kr<5;kr++){
  const y=224+kr*4.6,i=y-220,x0=300-i*.7+9,x1=404-i*.15-9,n=kr===0?13:14,kw=(x1-x0)/n;
  for(let c=0;c<n;c++){
   const x=x0+c*kw,w=kw-1.05,h=3.2;
   Q(x,y,w,h,'#20242b');Q(x,y,w,.65,'#424954');Q(x,y+h-.5,w,.5,'#181c22');
   if(c%3===0)Q(x+Math.max(1,w*.35),y+1.4,Math.max(.5,w*.25),.45,'#6a7078');
  }
 }
 const sy=247,sx=300-(sy-220)*.7+9,ex=404-(sy-220)*.15-9,skw=(ex-sx)/14;
 Q(sx+2.5*skw,sy,7*skw-1.05,3.2,'#20242b');
 Q(sx+2.5*skw,sy,7*skw-1.05,.65,'#424954');
 Q(sx+2.5*skw,sy+2.7,7*skw-1.05,.5,'#181c22');
 Q(330,252,44,6,'#9299a3');Q(330,252,44,1,'#c8cdd3');Q(332,257,40,.6,'#777f89');
 for(let i=0;i<10;i++)Q(306+i*2,222,.8,.8,'#7a8088');
 for(let i=0;i<60;i++)Q(R(312,392),R(220,223.6),.5,.5,N?'#9fc4ff88':'#e4f3ff88');

 // caneca de café
 B(271,258,12,3,DG,.45);
 Q(262,238,18,18,'#f2f2ee');Q(276,238,4,18,'#d5d5cf');Q(262,237,18,2,'#e8e8e2');Q(264,238,14,1.6,'#5a3418');
 Q(280,241,5,2,'#e0e0da');Q(284,241,2,10,'#e0e0da');Q(280,251,5,2,'#e0e0da');Q(281,242,3,.6,'#fff');
 Q(262,245,18,1.6,'#2b64ff');Q(262,246.4,18,.5,'#1f4fd0');Q(263.5,239,1.2,9,'#ffffffb0');

 // livro pixel art em perspectiva
 const nr=RN(31),NX=424,NY=238,NW=46,NH=14,K=.5,sn=v=>Math.round(v*2)/2,xl=y=>sn(NX-(y-NY)*K);
 const cov=N?['#7a6a52','#665640','#4a3d2c','#8f7c60']:['#9a7448','#7a5c3a','#5a4228','#b48c5a'];
 const pg=N?['#b8ad8c','#9c9274']:['#f2e8c6','#d9cba2'];
 B(xl(NY+NH)+NW/2+2,NY+NH+4.5,NW/2+5,3,N?['#1b3a2a','#14301f']:['#2a6b2a','#1f5a22'],.1);
 for(let y=NY;y<NY+NH;y+=.5){const x=xl(y)+NW;Q(x,y+.5,.5,3,y%2?pg[1]:pg[0]);Q(x,y+3,.5,.5,cov[2])}
 for(let y=NY;y<NY+NH;y+=.5){const x=xl(y);Q(x,y,NW,.5,y===NY?cov[3]:y<NY+1.5?cov[0]:cov[1]);Q(x+NW-.5,y,.5,.5,cov[2])}
 for(let i=0;i<140;i++){const y=sn(NY+1+nr()*(NH-1.5));Q(xl(y)+1.5+sn(nr()*(NW-3)),y,.5,.5,nr()>.5?cov[0]:cov[2])}
 for(let y=NY+3.5;y<NY+8;y+=.5)Q(xl(y)+14,y,15,.5,y===NY+7.5?'#c9b98e':'#f4ecd2');
 Q(xl(NY+5)+16,NY+5,9,.5,'#b9a77e');Q(xl(NY+6.5)+16,NY+6.5,6,.5,'#b9a77e');
 for(let y=NY;y<NY+NH;y+=.5)Q(xl(y)+NW-7,y,1,.5,'#2b2b33');
 const yb=NY+NH,xb=xl(yb);
 Q(xb,yb,NW+.5,.5,cov[2]);for(let y=yb+.5;y<yb+3;y+=.5)Q(xb,y,NW+.5,.5,(y*2)%2?pg[1]:pg[0]);
 Q(xb,yb+3,NW+.5,1,'#4a3520');Q(xb,yb+4,NW+.5,.5,'#0003');Q(xb-.5,NY+NH,.5,4,cov[2]);
 for(let y=NY+1;y<NY+NH+2;y+=1.5){const x=y<NY+NH?xl(y):xb;Q(x+.5,y,.5,.5,'#2a1d12');Q(x-1,y-.5,1.5,.5,'#d4d9df');Q(x-1,y,.5,.5,'#8a8f98');Q(x-.5,y+.5,1,.5,'#6a7078')}
 Q(xb+33,yb+1.5,1,4,'#d84a4a');Q(xb+33,yb+5.5,.5,.5,'#d84a4a');Q(xb+33.5,yb+5,.5,.5,'#a83232');
 const px0=xl(NY+10)+5,py0=NY+10;
 for(let i=0;i<30;i+=.5){const x=px0+i,y=sn(py0-i*.18),c=i<1.5?'#2a2a2a':i<4?'#c0c6d0':i<25?'#2c3a66':'#1f2a4c';Q(x,y,.5,1.5,c);if(i>=4&&i<25)Q(x,y,.5,.5,'#4a5a90')}
 Q(px0+22,sn(py0-22*.18)-1,5,.5,'#d9dde3');Q(px0+26.5,sn(py0-22*.18)-1,.5,1.5,'#d9dde3');
 Q(px0+2,sn(py0-2*.18)+1.5,28,.5,'#00000030');

 // girassol
 Q(229,238,2,26,'#2f8a2f');Q(230.6,240,.5,24,'#246e24');B(222,250,6,3,GR,.1);B(238,254,6,3,GR,.1);
 for(let i=0;i<24;i++){const a=i/24*6.283;Q(230+Math.cos(a)*10.5,230+Math.sin(a)*10.5,1.6,1.2,i%2?'#f7d23a':'#f1c52e')}
 B(230,230,10,10,['#f6d94a','#f1c52e','#e6b72e'],.25);B(230,230,4.2,4.2,['#7a5a1a','#4b2e12'],.1);
 for(let a=0;a<30;a++){const ang=a*.618*6.283,d=Math.sqrt(a/30)*3.4;Q(230+Math.cos(ang)*d,230+Math.sin(ang)*d,.5,.5,'#3a2408')}

 // vaga-lumes e luzes noturnas
 if(N){for(let i=0;i<46;i++){const x=R(0,W),y=R(140,248);Q(x,y,.8,.8,'#ffe98a');if(r()>.65)Q(x-.4,y-.4,1.6,1.6,'#ffe98a55')}}
 }
}

/* ===== cenas dos capítulos (também usadas na capa do projeto) ===== */
function mini(id,kind,S0){const S=S0||2,W=94,H=76,g=cv(id,W*S,H*S),r=RN(kind*11+3);
 const q=(x,y,w,h,c)=>px(g,x*S,y*S,w*S,h*S,c);
 const b=(x,y,rx,ry,cols,j)=>blob(g,x*S,y*S,Math.max(1,Math.round(rx*S)),Math.max(1,Math.round(ry*S)),cols,r,j);
 const cl=(x,y,rx,ry)=>{b(x,y,rx,ry,CL);b(x-rx*.55,y+ry*.22,rx*.55,ry*.72,CL);b(x+rx*.58,y+ry*.16,rx*.5,ry*.66,CL)};
 sky(g,W*S,H*S,[22,125,224],[126,200,245],14);

 if(kind==1){ // HelpDesk: monitor com chamados, headset e ticket
  q(0,0,W,H,'#e9f2fb');q(0,58,W,18,'#cfd9e2');q(0,58,W,1,'#b5c2cf');
  q(4,5,30,20,'#bfe3fb');cl(19,13,10,5);q(4,5,30,1,'#fff');q(4,5,1,20,'#fff');q(33,5,1,20,'#c7d6e4');q(4,24,30,1,'#c7d6e4');
  q(3,49,88,7,'#b07a4e');q(3,49,88,2,'#c99363');q(3,55,88,1,'#8a5c38');q(7,56,3,12,'#7d5738');q(84,56,3,12,'#7d5738');
  q(21,14,44,31,'#2b3038');q(23,16,40,26,'#163a66');q(24,17,38,5,'#2b64ff');q(26,18,10,2,'#fff');
  [[24,'#4bd06a'],[31,'#ffd966'],[38,'#ff8a65']].forEach(([y,c])=>{q(25,y,34,5,'#fff');q(26,y+1,2,2,c);q(29,y+1,20,1,'#9fb3c8');q(29,y+3,14,1,'#c7d6e4');q(53,y+1,3,3,'#d6e4f0')});
  q(40,45,8,3,'#3b424c');q(35,48,18,2,'#4d5560');
  q(28,51,32,4,'#3a4048');for(let i=0;i<8;i++)q(29+i*3.8,52,3,1,'#5a6068');
  q(7,44,13,10,'#fff');q(8,45,10,1,'#9fb3c8');q(8,47,7,1,'#c7d6e4');q(8,49,9,1,'#c7d6e4');q(16,44,3,3,'#2b64ff');
  q(74,27,2,14,'#4a5560');q(86,27,2,14,'#4a5560');q(74,25,14,3,'#4a5560');q(76,23,10,2,'#5d6b79');
  q(71,38,5,9,'#2b3038');q(85,38,5,9,'#2b3038');q(72,40,3,5,'#4a5560');q(86,40,3,5,'#4a5560');
  q(63,52,6,5,'#fff');q(69,53,2,2,'#e0e0da');
 }
 if(kind==2){ // MAX SHOP: vitrine de e-commerce com sacola e carrinho
  cl(18,12,13,6);cl(78,18,10,5);q(0,60,W,16,'#7ec850');for(let i=0;i<10;i++)b(r()*W,62+r()*12,7,3,GR,r);
  q(16,26,62,36,'#f4e7c8');q(16,26,62,3,'#e3d2a8');q(14,33,66,7,'#e84a4a');
  for(let i=0;i<9;i++)q(15+i*7.3,33,3.4,7,'#fff');q(16,32,62,1,'#b83a2a');
  q(22,18,50,8,'#2b64ff');q(26,21,18,2,'#fff');q(47,21,8,2,'#cfe9ff');q(58,21,8,2,'#fff');
  q(22,42,24,18,'#aee0f8');q(22,42,24,1,'#fff');q(22,59,24,1,'#d6ecfd');
  q(24,44,1,14,'#8a6a4a');q(28,46,9,11,'#f6c93a');q(30,48,5,6,'#f1c52e');q(38,45,4,12,'#e84a4a');q(39,47,2,4,'#f7a8c8');
  q(54,40,20,22,'#8a6a4a');q(56,42,16,18,'#aee0f8');q(71,50,1,3,'#f6c93a');
  q(4,52,16,14,'#fff');q(6,50,3,3,'#c7d6e4');q(15,50,3,3,'#c7d6e4');q(7,54,10,2,'#f08a2a');q(7,58,6,1,'#d9537a');
  q(74,55,14,1,'#8a9099');q(74,55,1,8,'#8a9099');q(87,55,1,8,'#8a9099');q(78,50,1,6,'#8a9099');q(76,50,6,1,'#8a9099');
  b(77,64,2,2,['#333','#222'],r);b(86,64,2,2,['#333','#222'],r);q(77,58,11,4,'#7ec850');
 }
 if(kind==3){ // RotinApp: celular com tarefas, microfone e brilhos de IA
  cl(16,14,12,6);cl(78,20,10,5);q(0,68,W,8,'#7ec850');
  q(32,6,32,64,'#2b3038');q(34,9,28,58,'#f7fbff');q(34,9,28,5,'#2b64ff');q(40,7,12,1,'#111');
  q(36,16,20,2,'#5d6b79');q(36,19,12,1,'#9fb3c8');
  for(let i=0;i<3;i++){const y=22+i*8;q(36,y,5,5,i<2?'#4bd06a':'#fff');
   if(i<2){q(37,y+2,1,1,'#fff');q(38,y+1,1,2,'#fff')}else q(36,y,5,1,'#9fb3c8');
   q(43,y+1,i===2?10:13,1,i===2?'#9fb3c8':'#5d6b79');q(43,y+3,8,1,'#c7d6e4')}
  b(48,60,4,4,['#2b64ff','#1f4fd0'],r);q(47,57,2,4,'#fff');q(46,60,4,1,'#fff');q(47,61,2,1,'#7fb8f5');
  q(55,57,1,6,'#5aaaf3');q(58,55,1,10,'#8fc7f5');q(39,57,1,6,'#5aaaf3');q(36,55,1,10,'#8fc7f5');
  const star=(x,y,c)=>{q(x,y-2,1,5,c);q(x-2,y,5,1,c);q(x-1,y-1,3,1,c);q(x,y,1,1,'#fff')};
  star(22,30,'#f6c93a');star(73,38,'#fff');star(77,46,'#f6c93a');
 }
 if(kind==4){ // Estoque de roupas: boutique com arara, manequim e caixas
  cl(18,12,12,6);cl(76,18,10,5);q(0,62,W,14,'#7ec850');
  q(14,25,64,37,'#f7e6ea');q(14,25,64,2,'#e9c9d2');
  q(12,32,68,7,'#d9537a');for(let i=0;i<10;i++)q(13+i*6.8,32,3.2,7,'#fff');q(14,32,64,1,'#b83a62');
  q(26,19,40,7,'#d9537a');q(30,21,6,2,'#fff');q(38,21,6,2,'#fff');q(46,21,6,2,'#fff');q(54,21,8,2,'#f7d6e0');
  q(20,42,30,18,'#fff');q(20,42,30,1,'#d6e4f0');q(20,42,1,18,'#d6e4f0');
  q(22,47,26,1,'#8a6a4a');q(24,47,1,10,'#8a6a4a');q(45,47,1,10,'#8a6a4a');
  q(26,48,8,9,'#e84a4a');q(29,48,2,3,'#f7a8c8');q(36,48,7,8,'#f6c93a');q(44,48,5,7,'#8fc7f5');
  q(56,42,18,20,'#8a6a4a');q(58,44,14,16,'#bfe3fb');q(71,50,1,3,'#f6c93a');
  q(4,50,10,2,'#c9a45a');q(8,52,2,10,'#e8dcc2');q(4,54,10,6,'#e84a4a');q(8,60,2,4,'#e8dcc2');q(5,64,8,2,'#5a4228');
  q(76,55,16,11,'#b07a4e');q(78,57,12,1,'#d9b98a');q(82,55,2,11,'#d9b98a');q(78,48,12,7,'#c99363');q(80,49,8,1,'#e8c89a');
 }
 if(kind==5){ // Fornecedores: galpão, caixas e caminhão de entrega
  cl(20,12,12,6);cl(74,18,10,5);q(0,60,W,16,'#7ec850');
  q(10,28,54,32,'#9aa7b4');q(8,26,58,5,'#5d6b79');q(10,28,54,2,'#b8c4cf');q(10,30,54,1,'#7f8c99');
  q(26,40,22,20,'#4a5560');for(let i=0;i<4;i++)q(27,i*5+42,20,1,'#3b464f');
  q(14,33,14,5,'#2b64ff');q(16,34,5,1,'#fff');q(23,34,3,1,'#cfe9ff');
  q(2,50,8,8,'#b07a4e');q(3,52,6,1,'#d9b98a');q(2,58,8,1,'#8a5c38');q(4,44,6,6,'#c99363');q(5,45,4,1,'#e8c89a');
  q(58,44,32,16,'#f2f2ee');q(58,44,32,2,'#d6dde3');q(58,52,18,2,'#f08a2a');q(82,44,8,16,'#f08a2a');
  q(76,48,12,10,'#fff');q(78,49,8,6,'#aee0f8');q(83,47,5,5,'#aee0f8');
  b(64,62,3,3,['#333','#222'],r);b(84,62,3,3,['#333','#222'],r);q(66,60,1,2,'#999');q(86,60,1,2,'#999');
  q(11,38,7,9,'#fff');q(12,39,5,1,'#9fb3c8');q(12,41,4,1,'#c7d6e4');q(12,43,3,1,'#4bd06a');
 }
 if(kind==6){ // Controle de Gastos: gráfico, carteira, calculadora e moedas
  q(0,0,W,H,'#eaf5ea');q(0,58,W,18,'#cfe0cc');q(0,58,W,1,'#b6cbb0');
  q(50,9,38,28,'#fff');q(50,9,38,1,'#d6e4f0');q(50,9,1,28,'#d6e4f0');
  q(54,13,1,20,'#c7d6e4');q(54,32,30,1,'#c7d6e4');
  q(58,26,3,5,'#8fc7f5');q(64,23,3,8,'#5aaaf3');q(70,20,3,11,'#2b64ff');
  for(let i=0;i<8;i++){q(56+i*3.6,29-i*1.6,3.6,1,'#4bd06a');q(57+i*3.6,28-i*1.6,1.5,1,'#7ec850')}
  q(8,14,24,24,'#5d6b79');q(10,16,20,5,'#d9f3d2');q(12,18,16,1,'#2a7d2a');
  for(let yy=0;yy<3;yy++)for(let xx=0;xx<4;xx++)q(11+xx*5,24+yy*4,3,2,'#e8ecef');
  q(4,48,86,8,'#b07a4e');q(4,48,86,2,'#c99363');q(4,55,86,1,'#8a5c38');
  q(16,36,26,14,'#8a5c38');q(16,36,26,3,'#a8743c');q(19,40,20,8,'#6e452a');q(24,40,12,2,'#7ec850');q(28,42,10,2,'#a7e05f');q(38,40,3,5,'#2b64ff');
  [[52,46,1],[58,46,2],[65,45,3],[71,45,4]].forEach(([x,y,n])=>{for(let i=0;i<n;i++){q(x,y-i*3,6,3,'#f6c93a');q(x,y-i*3,6,1,'#ffe98a');q(x+1,y-i*3+1,4,1,'#e9a91e')}});
 }
}
/* ===== seção azul: borda, decoração ===== */
function drawDeco(){let g=cv('c-edge',240,14),r=RN(5);for(let x=0;x<240;x++){const h=3+r()*7|0;px(g,x,0,1,h,'#f5f5f1');for(let k=0;k<3;k++)if(r()>.7)px(g,x,h+k*2,1,1,['#f5f5f1','#cfe6fb','#8cc3f4'][k])}
 const side=(id,flip)=>{const g=cv(id,50,120),r=RN(flip?9:4);for(let i=0;i<7;i++)blob(g,flip?44-r()*14:r()*14,r()*40|0,10+r()*8|0,8+r()*8|0,GR,r);for(let i=0;i<5;i++)blob(g,flip?44-r()*12:r()*12,50+r()*18|0,10,8,DG,r);cloud(g,flip?30:20,92,18,7,r);for(let i=0;i<4;i++)blob(g,flip?40:8,110+i*2,12,5,GR,r)};
 side('c-dl',0);side('c-dr',1)}

/* ===== girassol ===== */
(()=>{const W=65,H=90,g=cv('c-sun',W,H),r=RN(12);sky(g,W,H,[40,140,236],[130,200,245],8);cloud(g,48,22,14,7,r);cloud(g,10,32,8,4,r);
 const cx=28,cy=30;for(let y=-24;y<=24;y++)for(let x=-24;x<=24;x++){const d=Math.hypot(x,y),a=Math.atan2(y,x);if(d<9)px(g,cx+x,cy+y,1,1,r()>.5?'#4b2e12':'#6b4416');else if(d<12)px(g,cx+x,cy+y,1,1,r()>.5?'#e9a91e':'#c98a14');else if(d<14+Math.abs(Math.sin(a*6))*8)px(g,cx+x,cy+y,1,1,['#f7d23a','#f4bd22','#fbe45c'][r()*3|0])}
 blob(g,40,36,3,2,['#f6d94a','#2b2b2b'],r);px(g,38,34,3,1,'#cfe9ff');
 [[52,52],[8,60]].forEach(([x,y])=>{for(let i=-5;i<=5;i++)for(let k=-5;k<=5;k++)if(Math.hypot(i,k)<5&&Math.hypot(i,k)>2)px(g,x+i,y+k,1,1,'#f7d23a');px(g,x-1,y-1,3,3,'#6b4416')});
 for(let y=70;y<H;y++)for(let x=0;x<W;x++)px(g,x,y,1,1,GR[Math.min(3,((y-70)/6+r())|0)]);for(let i=0;i<10;i++)blob(g,r()*W,76+r()*12,5,4,DG,r)})();
(()=>{const g=cv('c-gr',240,14),r=RN(2);px(g,0,6,240,8,'#a7e05f');for(let x=0;x<240;x++){const h=r()*6|0;px(g,x,6-h,1,h+1,'#a7e05f');if(r()>.6)px(g,x,8+r()*5|0,1,1,'#8fcc4b')}})();


/* ===== vapor animado da caneca (camada própria) ===== */
function steamLoop(){
 const c=document.getElementById('c-steam');if(!c)return;
 const W=960,H=540;c.width=W;c.height=H;
 const g=c.getContext('2d'),pr=RN(44),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const MX=271,MY=238.4,N=78,LIFE=reduce?6800:5000,parts=[]; // MX/MY: boca da caneca, em coordenadas 480x270
 for(let i=0;i<N;i++){
  const core=pr()<.4; // miolo mais opaco + bordas mais leves
  parts.push({
   o:i/N+(pr()-.5)*.35/N,              // mesma vida para todos + fases em leque: emissão constante
   rise:47+pr()*5,                     // altura parecida: o fio não se parte
   off:(pr()-.5)*(core?4:7),           // afastamento do eixo do fio
   size:(core?.58:.72)+pr()*.34,       // tamanho base
   alpha:(core?.43:.28)+pr()*.16,      // opacidade base
   core
  });
 }
 const sm=t=>t*t*(3-2*t);
 // mesma "brisa" para todas as baforadas: o fio ondula junto, sem quebrar
 const wind=(u,w)=>(reduce?.6:1)*(-2.7*u*u+2.2*Math.sin(u*5.4+w)*u+.9*Math.sin(u*10.6-w*1.9+1.4)*u);
 const tints=()=>document.documentElement.dataset.theme==='night'
  ?['#f2f7ff','#dbe8ff','#b9cff5']
  :['#f5fbff','#e6f4ff','#d2e8ff'];
 // tufo de fumaça: bloco central + braços, alinhado à grade de pixels do hero (2x)
 const puff=(x,y,sz,a,tint)=>{
  const s=Math.max(2,Math.round(sz*2)),sx=Math.round(x*2),sy=Math.round(y*2),
   h=Math.max(1,Math.round(s*.55)),m=Math.round((s-h)/2);
  g.fillStyle=tint;
  g.globalAlpha=a;g.fillRect(sx,sy,s,s);
  g.globalAlpha=a*.55;
  g.fillRect(sx-h,sy+m,h,h);g.fillRect(sx+s,sy+m,h,h);
  g.fillRect(sx+m,sy-h,h,h);g.fillRect(sx+m,sy+s,h,h);
 };
 // uma névoa curta na boca da caneca: o vapor não "nasce do nada"
 const mouth=(t,T)=>{
  const pulse=.18+.05*Math.sin(t*.0017);
  g.fillStyle=T[0];
  for(let i=0;i<3;i++){
   const x=MX-3+i*3,y=MY-.6+Math.sin(t*.0013+i*2)*.4;
   g.globalAlpha=pulse*(i===1?1:.65);
   g.fillRect(Math.round(x*2),Math.round(y*2),4,3);
  }
 };
 const at=(p,u,w)=>[MX+p.off*(.3+.7*u)+wind(u,w),MY-u*p.rise];
 g.clearRect(0,0,W,H);
 const start=performance.now();
 const paint=t=>{
  g.clearRect(0,0,W,H);
  const T=tints(),w=t*.0013;
  for(const p of parts){
   const u=((t-start)/LIFE+p.o)%1;
   // entra e sai suavemente: a baforada nunca aparece/some de repente
   const a=sm(Math.min(1,u/.04))*(1-sm(Math.max(0,(u-.48)/.52)))*p.alpha;
   if(a<.008)continue;
   const [x,y]=at(p,u,w);
   puff(x,y,(1+u*1.1)*p.size,a,T[p.core?(u<.5?0:1):(u<.35?1:2)]);
  }
  mouth(t,T);
  g.globalAlpha=1;requestAnimationFrame(paint);
 };
 requestAnimationFrame(paint);
}

/* ===== nuvens (deriva contínua) e copas das árvores (balanço em CSS) ===== */
const Nature=(()=>{
 const S=2,W=480,H=270,CW=W*S,CH=H*S,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let base=null,skyG=null,clouds=[],on=false;
 const el=id=>document.getElementById(id);
 // sprite de nuvem: mesma receita de antes, mas em canvas próprio para poder deslizar
 function cloudSprite(cx,cy,rx,ry,seed){
  const pad=10,w=Math.ceil((rx+pad)*2*S),h=Math.ceil((ry+pad)*2*S),c=document.createElement('canvas');
  c.width=w;c.height=h;
  const g=c.getContext('2d'),r=RN(seed),bx=(rx+pad)*S,by=(ry+pad)*S;
  const bl=(dx,dy,ax,ay)=>blob(g,Math.round(bx+dx*S),Math.round(by+dy*S),Math.max(1,Math.round(ax*S)),Math.max(1,Math.round(ay*S)),CL,r,.15);
  bl(0,0,rx,ry);bl(-rx*.55,ry*.22,rx*.55,ry*.72);bl(rx*.58,ry*.16,rx*.5,ry*.66);bl(rx*.04,-ry*.42,rx*.62,ry*.52);
  // velocidade quase igual entre as nuvens: mantém o céu sempre povoado (sem "vazios" longos)
  return {cv:c,bx,by,x:cx,y:cy,ph:r()*6.283,speed:.0016*(.96+r()*.08),bob:1+r()*1.2};
 }
 // sprite de folhagem: o sorteio dos tufos é fixo, então some o "chiado" entre quadros
 function leafSprite(cx,cy,rx,ry,cols,n,hi,seed){
  const pad=6,w=Math.ceil((rx+pad)*2*S),h=Math.ceil((ry+pad)*2*S),c=document.createElement('canvas');
  c.width=w;c.height=h;
  const g=c.getContext('2d'),r=RN(seed),bx=(rx+pad)*S,by=(ry+pad)*S;
  blob(g,Math.round(bx),Math.round(by),Math.max(1,Math.round(rx*S)),Math.max(1,Math.round(ry*S)),cols,r);
  for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*.95,qx=Math.cos(a)*rx*d,qy=Math.sin(a)*ry*d;
   px(g,Math.round(bx+qx*S),Math.round(by+qy*S),(.8+r()*1.4)*S,(.6+r()*.8)*S,qy<-ry*.15?cols[0]:qy>ry*.3?cols[cols.length-1]:cols[1])}
  if(hi)for(let i=0;i<n*.45;i++){const a=r()*6.283,d=Math.sqrt(r())*.85;
   px(g,Math.round(bx+Math.cos(a)*rx*d*S),Math.round(by+Math.sin(a)*ry*d*.9*S),(.6+r()*.9)*S,(.5+r()*.5)*S,hi)}
  return {cv:c,bx,by,x:cx,y:cy};
 }
 function build(n){
  const sk=el('c-sky'),tl=[el('c-trees-a'),el('c-trees-b'),el('c-trees-c')];
  if(!sk||tl.some(c=>!c))return;
  // céu parado (gradiente, estrelas e lua) num canvas fora da tela
  base=document.createElement('canvas');drawHero(n,'sky',base);
  clouds=CLOUDS.map((c,i)=>cloudSprite(c[0],c[1],c[2],c[3],101+i*7));
  sk.width=CW;sk.height=CH;skyG=sk.getContext('2d');
  // uma camada por árvore: cada copa pode balançar no seu ritmo (o desenho é feito uma única vez)
  const gs=tl.map(c=>{c.width=CW;c.height=CH;return c.getContext('2d')});
  TREE_CLUMPS.forEach((c,i)=>{
   const cols=c[4]==='GR'?GR:DG,hi=c[6]==='GR0'?GR[0]:GR[1];
   const s=leafSprite(c[0],c[1],c[2],c[3],cols,c[5],hi,211+i*13);
   gs[c[7]].drawImage(s.cv,Math.round(s.x*S-s.bx),Math.round(s.y*S-s.by));
  });
  paintSky(performance.now());
 }
 function paintSky(t){
  if(!base)return;
  skyG.clearRect(0,0,CW,CH);
  skyG.drawImage(base,0,0);
  const span=W+120;
  for(const c of clouds){
   const x=(((c.x+t*c.speed+60)%span)+span)%span-60;
   const y=c.y+(Math.sin(t*.00021+c.ph)-Math.sin(c.ph))*c.bob;
   // sem arredondar: a deriva fica contínua (sem "pulos" de 1px)
   skyG.drawImage(c.cv,x*S-c.bx,y*S-c.by);
  }
 }
 function start(){
  if(on)return;on=true;
  if(reduce)return;
  requestAnimationFrame(function tick(t){paintSky(t);requestAnimationFrame(tick)});
 }
 return {build,start};
})();

const Art={theme(n){setPal(n);drawHero(n,'world');drawDeco();Nature.build(n);setPal(0)}};
Art.theme(0);Nature.start();steamLoop();

/* ===== passarinhos no céu (camada própria) ===== */
function birdsLoop(){
 const c=document.getElementById('c-birds');if(!c)return;
 const W=960,H=540;c.width=W;c.height=H;
 const g=c.getContext('2d'),pr=RN(83),M=90,W0=480,span=W0+2*M;
 // bandos: n = pássaros, y = altura, dir = sentido, speed = px de arte/s
 const flocks=[
  {n:5,y:56,dir:1,speed:17,size:5,ph:0},
  {n:3,y:102,dir:-1,speed:12,size:3,ph:300},
  {n:1,y:84,dir:1,speed:22,size:3,ph:520}
 ];
 const offs=[[0,0],[11,4],[11,-4],[22,8],[22,-8]],birds=[];
 for(const f of flocks)for(let i=0;i<f.n;i++)birds.push({
  f,sx:offs[i][0]+(pr()-.5)*2,sy:offs[i][1]+(pr()-.5)*2,
  seed:pr()*6.283,flap:.019+pr()*.007,glide:.00035+pr()*.00025
 });
 const paint=t=>{
  g.clearRect(0,0,W,H);
  const night=document.documentElement.dataset.theme==='night';
  g.fillStyle=night?'#b3cae8':'#26323d';g.globalAlpha=night?.7:.8;
  const el=t*.001;
  for(const b of birds){
   const f=b.f;
   let lx=(el*f.speed+f.ph)%span;            // posição do líder, com sobra fora da tela
   lx=f.dir>0?lx-M:W0+M-lx;
   const x=lx-f.dir*b.sx+Math.sin(el*1.3+b.seed*4)*.8,
    y=f.y+Math.sin((lx+M)*.013+f.ph*.01+el*.22)*3.5+b.sy+Math.sin(el*1.7+b.seed*3)*1.1,
    env=.35+.65*Math.max(0,Math.sin(t*b.glide+b.seed*2.3)), // alterna bater asas e planar
    s=Math.sin(t*b.flap+b.seed)*env,bx=Math.round(x),by=Math.round(y),ar=f.size===5?2:1;
   const put=(dx,dy)=>g.fillRect((bx+dx)*2,(by+dy)*2,2,2); // 1 px de arte (= 2 do canvas)
   if(s>.25){put(-ar,-1);put(ar,-1);if(ar>1){put(-1,0);put(1,0);put(0,1)}else put(0,0)}
   else if(s<-.25){if(ar>1){put(0,-1);put(-1,0);put(1,0)}else put(0,0);put(-ar,1);put(ar,1)}
   else{put(-ar,0);put(-1,0);put(1,0);put(ar,0);put(0,1)}
  }
  g.globalAlpha=1;requestAnimationFrame(paint);
 };
 requestAnimationFrame(paint);
}
birdsLoop();
