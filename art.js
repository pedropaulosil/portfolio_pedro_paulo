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

/* ===== hero ===== */
function drawHero(N){
 const W=480,H=270,g=cv('c-hero',W,H),r=RN(7),R=(a,b)=>a+r()*(b-a),Q=(x,y,w,h,c)=>px(g,x,y,w,h,c),B=(x,y,rx,ry,c,j)=>blob(g,x,y,rx,ry,c,r,j);
 // folhagem com volume: massa mais tufos claros em cima e escuros embaixo
 const leaf=(x,y,rx,ry,cols,n)=>{B(x,y,rx,ry,cols);for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r()),qx=x+Math.cos(a)*rx*d*.9,qy=y+Math.sin(a)*ry*d*.9;Q(qx,qy,2+r()*4,2,qy<y?cols[0]:cols[cols.length-1])}};
 // céu em faixas com serrilhado entre elas
 const sk=N?[[8,16,46],[44,76,140]]:[[27,140,238],[116,200,248]],nb=18,bh=194/nb,cs=[];
 for(let i=0;i<nb;i++){const t=i/(nb-1),c=k=>Math.round(sk[0][k]+(sk[1][k]-sk[0][k])*t);cs.push(`rgb(${c(0)},${c(1)},${c(2)})`);Q(0,i*bh,W,bh+1,cs[i])}
 for(let i=1;i<nb;i++)for(let x=i%2;x<W;x+=2)Q(x,i*bh-1,1,1,cs[i]);
 if(N){const q=RN(99);for(let i=0;i<230;i++){const x=q()*W,y=q()*150;Q(x,y,1,1,q()>.85?'#fff':'#9db8ff');if(q()>.97){Q(x-1,y,3,1,'#fff');Q(x,y-1,1,3,'#fff')}}
  B(116,44,13,13,['#fffbe0','#efe9b8','#d9d29a'],.1);[[112,40,3],[120,48,2],[110,50,2]].forEach(([x,y,s])=>Q(x,y,s,s,'#cfc78a'))}
 [[270,56,72,34],[156,136,60,20],[40,116,44,16],[396,60,44,22],[300,142,56,18],[120,82,36,12],[446,132,40,14]].forEach(c=>cloud(g,...c,r));
 // cidade e torre
 const bc=N?['#31456e','#3d5688','#283a5e']:['#6b93c4','#86a9d3','#4a77ac'];
 for(let x=66;x<290;x+=12){const h=14+r()*44|0;Q(x,182-h,11,h+6,bc[r()*3|0]);Q(x,182-h,11,2,N?'#5a74a8':'#a9c6e6');for(let k=4;k<h-2;k+=5)for(let m=2;m<9;m+=4)if(r()>.35)Q(x+m,182-h+k,2,2,N?(r()>.5?'#ffd966':'#4a5f8c'):'#d6ecfd')}
 const tc=N?'#8fa3c8':'#a8b4c0',td=N?'#6a7ea6':'#7f8c99';
 Q(180,120,14,64,tc);Q(182,100,10,22,tc);Q(184,84,6,18,tc);Q(186,70,2,16,td);Q(186,58,1,14,td);Q(190,120,4,64,td);[150,164,130].forEach(y=>Q(178,y,18,2,td));Q(182,108,10,2,td);if(N)Q(185,55,2,2,'#ff5a5a');
 for(let x=0;x<300;x+=18)leaf(x,182,16,12,DG,6);
 // chão
 for(let y=184;y<H;y++){const t=(y-184)/(H-184);for(let x=0;x<W;x++)Q(x,y,1,1,GR[Math.max(0,Math.min(3,(t*2.8+(r()-.5)*1.7)|0))])}
 for(let i=0;i<650;i++){const x=R(0,W),y=R(188,H);Q(x,y,1,3,GR[0]);Q(x+1,y+1,1,2,GR[1])}
 // caminho e banco
 const pc=N?['#8a7660','#74624e','#5a4a3a']:['#d8b78a','#c39a6a','#a98258'];
 for(let x=0;x<230;x++){const yc=218-x*.16+Math.sin(x/17)*2,w=17-x*.05;Q(x,yc-1,1,1,pc[2]);for(let k=0;k<w;k++)Q(x,yc+k,1,1,r()>.3?pc[0]:pc[1])}
 for(let i=0;i<16;i++)leaf(R(0,236),R(248,270),R(10,18),6,[GR[1],GR[2],GR[3]],4);
 for(let i=0;i<60;i++){const x=R(395,475),y=R(214,262),c=['#e84a4a','#f7a8c8','#fff','#8fd1f7'][r()*4|0];Q(x,y+1,1,3,'#3a8a3a');Q(x-1,y,3,1,c);Q(x,y-1,1,3,c);Q(x,y,1,1,'#f7d23a')}
 Q(84,170,26,3,'#5a3d4d');Q(84,176,26,3,'#6e4a5e');Q(86,179,2,9,'#3a2a33');Q(106,179,2,9,'#3a2a33');Q(84,188,26,2,'#0003');
 // árvores da esquerda
 Q(80,128,8,64,'#6b4a2b');Q(85,128,3,64,'#4b321c');leaf(84,112,44,28,GR,44);leaf(54,128,24,16,DG,14);leaf(116,126,24,16,DG,14);
 Q(18,156,6,36,'#6b4a2b');leaf(22,144,22,16,GR,16);
 // árvore grande da direita
 for(let y=0;y<212;y++){const fl=Math.max(0,y-188)*.7,x0=412-y*.08-fl|0,x1=468-y*.14+fl*.6|0;for(let x=x0;x<x1;x++){const e=x-x0,f=r();Q(x,y,1,1,f>.93?'#8a6238':(e%7<2||x1-x<4)?'#4b321c':e%5===0?'#8a6238':'#6b4a2b')}}
 leaf(410,20,68,40,DG,70);leaf(464,60,44,52,DG,60);leaf(340,14,52,28,DG,40);leaf(380,84,40,28,DG,28);leaf(430,130,48,28,DG,28);
 leaf(430,24,32,18,GR,30);leaf(380,8,28,16,GR,20);leaf(472,100,20,24,GR,16);
 // sombra do laptop
 B(352,248,76,9,N?['#1b3a2a','#14301f']:['#2a6b2a','#1f5a22'],.1);
 // tampa e tela
 Q(304,150,96,66,'#2b3038');Q(304,150,96,2,'#4d5560');Q(304,150,2,66,'#3b424c');Q(398,150,2,66,'#1c2026');
 const sc=N?['#0f1e48','#16295c','#1d3570','#244184','#2c4e98','#3559ab']:['#3f9df0','#55aaf3','#6fbbf6','#86c8f8','#9ad6fb','#b2e2fc'];
 sc.forEach((c,i)=>Q(310,156+i*8.7,84,9,c));
 if(N){for(let i=0;i<16;i++)Q(R(311,392),R(157,190),1,1,'#fff')}
 [[318,170,16],[326,166,10],[360,182,18],[366,178,10]].forEach(([x,y,w])=>{Q(x,y,w,5,CL[0]);Q(x,y+4,w,2,CL[2])});
 for(let i=0;i<26;i++){Q(326+i*1.3,156+i*2,7,1,'#ffffff30');Q(344+i*1.3,156+i*2,3,1,'#ffffff22')}
 Q(351,152,2,2,'#11141a');
 // dobradiça e base
 Q(300,216,104,4,'#1a1d22');Q(300,216,104,1,'#3a4048');
 for(let i=0;i<36;i++)Q(300-i*.7,220+i,104+i*.55,1,i<2?'#d4d9df':i<32?'#b2b8c0':i<34?'#8a9099':'#6a7078');
 // teclas
 for(let kr=0;kr<5;kr++){const y=224+kr*5,i=y-220,x0=300-i*.7+9,x1=404-i*.15-9,n=14,kw=(x1-x0)/n;
  if(kr===4){Q(x0+3*kw,y,kw*7-1.4,3,'#262a31');Q(x0+3*kw,y,kw*7-1.4,1,'#3a4048')}
  else for(let c=0;c<n;c++){Q(x0+c*kw,y,kw-1.4,3,'#262a31');Q(x0+c*kw,y,kw-1.4,1,'#3a4048')}}
 Q(330,252,44,6,'#a3a9b1');Q(330,252,44,1,'#c8cdd3');
 for(let i=0;i<46;i++)Q(R(312,392),R(220,223.6),1,1,N?'#9fc4ff88':'#e4f3ff88');
 // caneca de café
 B(271,258,13,3,['#e8e8e2','#c8c8c2']);Q(262,238,18,18,'#f2f2ee');Q(274,238,6,18,'#d5d5cf');Q(262,237,18,3,'#e8e8e2');Q(264,238,14,2,'#5a3418');
 Q(280,242,5,2,'#e0e0da');Q(283,242,2,9,'#e0e0da');Q(280,250,5,2,'#e0e0da');Q(262,246,18,2,'#2b64ff');
 for(let k=0;k<10;k++){Q(268+Math.sin(k*.9)*2,229-k*2,1,2,'#ffffff99');Q(274+Math.sin(k*.9+2)*2,231-k*2,1,2,'#ffffff77')}
 // caderno e caneta
 for(let i=0;i<14;i++)Q(420-i*1.1,240+i,50,1,i===0?'#a07c4c':'#7a5c3a');
 Q(405,254,50,6,'#e8dcb4');for(let y=255;y<260;y+=2)Q(405,y,50,1,'#cfc19a');Q(404,259,52,3,'#5a4228');Q(440,241,3,13,'#c9a45a');
 for(let i=0;i<34;i++)Q(418+i,249-i*.12,1,2,i<27?'#2c3a66':'#c0c6d0');Q(430,247,6,1,'#d9dde3');
 // girassol e flores
 Q(229,238,2,26,'#2f8a2f');B(222,250,6,3,GR,.1);B(238,254,6,3,GR,.1);B(230,230,10,10,['#f6d94a','#f1c52e','#e6b72e'],.25);B(230,230,4,4,['#7a5a1a','#4b2e12'],.1);
 if(N)for(let i=0;i<22;i++)Q(R(0,W),R(150,245),2,2,'#ffe98a');
}

/* ===== cenas dos capítulos ===== */
function mini(id,kind){const W=94,H=76,g=cv(id,W,H),r=RN(kind*11+3);
 sky(g,W,H,[22,125,224],[126,200,245],8);
 if(kind==1){blob(g,12,66,26,12,['#f0a07a','#d9684c','#8f4a7c'],r);blob(g,70,64,28,14,['#f4b088','#d9684c','#8f4a7c'],r);blob(g,45,70,24,10,['#f7c09a','#e07a56','#8f4a7c'],r);
  px(g,44,14,8,42,'#eee');px(g,44,14,3,42,'#fff');px(g,47,8,3,6,'#d94a3a');px(g,45,11,6,4,'#d94a3a');px(g,42,46,3,10,'#d94a3a');px(g,51,46,3,10,'#d94a3a');px(g,56,12,5,52,'#555');px(g,56,20,10,1,'#555');cloud(g,16,18,12,6,r)}
 if(kind==2){cloud(g,22,16,14,7,r);cloud(g,70,24,12,6,r);px(g,0,56,W,20,'#4a6b8a');px(g,0,60,W,2,'#d9d9d0');for(let x=0;x<W;x+=10)px(g,x,66,5,1,'#fff');
  px(g,18,38,38,20,'#f2f2ee');px(g,18,38,38,3,'#cfd6dc');px(g,56,44,16,14,'#f08a2a');px(g,60,46,8,5,'#aee0f8');px(g,22,44,30,8,'#e84a3a');[[24,60],[52,60]].forEach(a=>{blob(g,a[0],a[1],5,5,['#333','#222'],r);px(g,a[0]-1,a[1]-1,2,2,'#999')})}
 if(kind==3){cloud(g,70,14,16,7,r);px(g,0,58,W,18,'#7ec850');for(let i=0;i<14;i++)blob(g,r()*W,60+r()*14,6,3,GR,r);
  for(let i=0;i<5;i++)px(g,22+i*10,24,10,10,i%2?'#fff':'#e84a3a');px(g,22,34,50,2,'#b83a2a');px(g,24,34,2,26,'#6b4a2b');px(g,70,34,2,26,'#6b4a2b');px(g,24,48,48,12,'#8a5a30');px(g,24,48,48,2,'#a8743c');
  [[30,46,'#e84a3a'],[40,46,'#f6c93a'],[50,46,'#7ec850'],[60,46,'#f08a2a']].forEach(a=>{blob(g,a[0],a[1],4,3,[a[2],a[2]],r)})}
  if(kind==5){cloud(g,24,14,14,6,r);cloud(g,74,24,12,5,r);px(g,0,58,W,18,'#7ec850');for(let i=0;i<8;i++)blob(g,r()*W,62+r()*12,7,3,GR,r);
  px(g,64,18,5,14,'#7d4a3a');blob(g,67,14,5,3,CL,r);px(g,18,32,58,28,'#9aa7b4');px(g,18,30,58,5,'#5d6b79');px(g,42,44,12,16,'#4a5560');[24,30,60,66].forEach(x=>px(g,x,40,4,4,'#cfe9ff'))}
 if(kind==6){cloud(g,28,14,14,6,r);cloud(g,72,22,12,5,r);px(g,0,56,W,20,'#7ec850');for(let i=0;i<8;i++)blob(g,r()*W,60+r()*12,7,3,GR,r);
  [[18,4],[40,7],[62,5]].forEach(([x,n])=>{for(let i=0;i<n;i++){px(g,x,54-i*4,14,4,'#c9981a');px(g,x,54-i*4,14,3,'#f6c93a');px(g,x+2,54-i*4,4,1,'#fff2a8')}})}
 if(kind==4){cloud(g,24,16,16,7,r);cloud(g,72,28,14,6,r);px(g,0,50,W,26,'#7ec850');for(let i=0;i<10;i++)blob(g,r()*W,56+r()*16,8,4,GR,r);
  px(g,66,14,2,40,'#6b4a2b');px(g,60,18,14,2,'#6b4a2b');px(g,0,62,W,2,'#777');px(g,0,66,W,2,'#777');
  px(g,6,46,60,16,'#f4f6f8');px(g,6,54,60,2,'#2b64ff');px(g,60,46,12,16,'#e8ecef');for(let x=10;x<56;x+=7)px(g,x,49,4,3,'#2b3a4a');px(g,63,48,6,4,'#2b3a4a')}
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


const Art={theme(n){setPal(n);drawHero(n);drawDeco();setPal(0)}};Art.theme(0);
