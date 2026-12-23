'use strict';
const $=s=>document.getElementById(s), cv=$('canvas'),ctx=cv.getContext('2d'), narrow=()=>innerWidth<=720;
const V=[['Sopra',3,-1,2],['Fianco',3,-2,-1],['Prua',1,-2,3],['Poppa',-1,-2,-3],['Sotto',3,1,-2]];
const colors=['#e7e0ca','#ffae52','#7695ad','#b4a387','#b5e3eb','#ef7059','#80dec2','#f7faff'];
const I=[1,2,3],abs=Math.abs,sg=Math.sign,idx=a=>abs(a)-1,val=(p,a)=>p[idx(a)]*sg(a),trans=(r,p)=>r.map(a=>val(p,a)),inv=(r,a)=>sg(a)*sg(r.find(x=>abs(x)==abs(a)))*(r.findIndex(x=>abs(x)==abs(a))+1);
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,b)=>a.map(x=>x*b),dist=(a,b)=>Math.hypot(...sub(a,b)),round=a=>Math.round(a*1000)/1000,clean=a=>a.map(round),copy=a=>JSON.parse(JSON.stringify(a)),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const center=o=>add(o.p,trans(o.r,DB[o.k].shape[0])),dims=o=>trans(o.r,DB[o.k].shape[1]).map(abs);
const part=(k,p=[0,0,0],c=0,r=I.slice())=>({k,p,c,r});
const viewsDemo=()=>DEMO.map(([k,p,c])=>part(k,p.slice(),c)),fresh=()=>[part('COK_C6')];
const esc=v=>String(v).replace(/[&<>"']/g,s=>'&#'+s.charCodeAt(0)+';');
let store={active:0,docs:[{name:'Atlante · Vipera III',items:viewsDemo()}]};
try{let v=JSON.parse(localStorage.getItem('yard1'));if(v&&v.docs[v.active])store=v}catch{}
let doc=store.docs[store.active],items=doc.items,selected=-1,view=0,u=3,v=-1,d=2,W,H,unit=8,focus=[0,0,0],draft=null,history=[],future=[],magnet=true,mirror=false,tick=1.5,spots=[],toastId,frame=0,painted=[],activeCat='0',copies=[],preview=null;
function msg(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toastId);toastId=setTimeout(()=>$('toast').style.display='none',2450)}
function persist(){doc.items=items;try{localStorage.setItem('yard1',JSON.stringify(store));$('saved').textContent='Salvato'}catch{$('saved').textContent='Errore';msg('Memoria piena. Esporta il progetto.')}}
function record(){history.push(copy(items));if(history.length>48)history.shift();future=[]}
function restore(a,b){if(!a.length)return;b.push(items);items=a.pop();draft=null;selected=-1;persist(); refresh()}
$('undo').onclick=()=>restore(history,future);$('redo').onclick=()=>restore(future,history);
function box(title,html){$('title').textContent=title;$('body').innerHTML=html;$('shade').hidden=false;$('body').scrollTop=0}
function closeBox(){$('shade').hidden=true}
$('shade').onclick=e=>{if(e.target===$('shade'))closeBox()};
function shelf(show){$('shelf').classList.toggle('hide',!show);if(show)catalog()}
function back(){if(!$('shade').hidden)closeBox();else if(narrow()&&!$('shelf').classList.contains('hide'))shelf(false);else if(draft||selected>=0){draft=null;selected=-1;refresh()}else projects()}
window.back=back;
const cache=new Map,tiles=new Map;
function img(k){k=DB[k].src;if(!cache.has(k)){if(cache.size>70){let keep=new Set(items.map(o=>DB[o.k].src));for(let key of cache.keys())if(!keep.has(key))cache.delete(key)}let im=new Image;im.onload=redraw;im.src='p/'+k+'.png';cache.set(k,im)}return cache.get(k)}
function tile(k,side,col){
 const key=k+'/'+side+'/'+col;if(tiles.has(key))return tiles.get(key);
 let im=img(k);if(!im.naturalWidth)return null;
 let a=document.createElement('canvas'),n=a.width=a.height=im.naturalWidth/3,g=a.getContext('2d',{willReadFrequently:true});
 g.drawImage(im,n*idx(side),side<0?n:0,n,n,0,0,n,n);
 const data=g.getImageData(0,0,n,n),pixels=data.data,cc=colors[col].slice(1).match(/../g).map(x=>parseInt(x,16));
 for(let j=0;j<pixels.length;j+=4){let br=pixels[j]/221;for(let i=0;i<3;i++)pixels[j+i]=cc[i]*br+7}
 g.putImageData(data,0,0);a.hit=pixels;
 if(tiles.size>=110)tiles.delete(tiles.keys().next().value);tiles.set(key,a);return a
}
function axes(o){let side=inv(o.r,d),h=inv(o.r,u),w=inv(o.r,v),[a,b]=[[3,-2],[3,1],[1,-2]][idx(side)],get=(x,y)=>abs(x)==abs(y)?sg(x*y):0;return [side,get(h,a),get(w,a),get(h,b),get(w,b)]}
const sx=p=>W/2+(val(p,u)-val(focus,u))*unit, sy=p=>H/2+(val(p,v)-val(focus,v))*unit;
function render(o,mode=0,index=-1){
 let p=center(o),x=sx(p),y=sy(p),size=DB[o.k].shape[2]*unit,[side,a,b,c,e]=axes(o),im=tile(o.k,side,o.c);
 if(x+size<0||y+size<0||x-size>W||y-size>H)return;
 if(!mode)painted.push({x,y,size,a,b,c,e,im,index});
 ctx.save();ctx.translate(x,y);ctx.transform(a,b,c,e,0,0);
 if(mode){ctx.shadowColor=mode===2?'#ff9569':mode===3?'#ffc165':'#66ffdc';ctx.shadowBlur=9;if(mode===3)ctx.globalAlpha=.77}
 if(im)ctx.drawImage(im,-size/2,-size/2,size,size);
 ctx.restore();
 if(mode){let m=dims(o),w=abs(val(m,u))*unit,h=abs(val(m,v))*unit;ctx.strokeStyle=mode===2?'#ff7665':mode===3?'#ffbf6b':'#6df5d9';ctx.setLineDash([5,3]);ctx.lineWidth=1.5;ctx.strokeRect(x-w/2-2,y-h/2-2,w+4,h+4);ctx.setLineDash([])}
}
function hit(x,y){return painted.filter(t=>{let dx=(x-t.x)/t.size,dy=(y-t.y)/t.size,xx=dx*t.a+dy*t.b+.5,yy=dx*t.c+dy*t.e+.5;if(xx<0||yy<0||xx>=1||yy>=1)return false;let n=(t.im&&t.im.width);return !n||t.im.hit[4*(Math.floor(xx*n)+Math.floor(yy*n)*n)+3]>40}).reverse().map(t=>t.index)}
function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(){
 frame=0;let R=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
 if(cv.width!=Math.round(W*R)||cv.height!=Math.round(H*R)){cv.width=Math.round(W*R);cv.height=Math.round(H*R)}
 ctx.setTransform(R,0,0,R,0,0);ctx.clearRect(0,0,W,H);
 const zero=[0,0,0];let grid=unit*3;while(grid<13)grid*=2;
 for(let dir of [0,1]){let start=dir?sy(zero):sx(zero),stop=dir?H:W;for(let n=Math.ceil(-start/grid);start+n*grid<stop;n++){let x=Math.round(start+n*grid)+.5;ctx.beginPath();ctx.moveTo(dir?0:x,dir?x:0);ctx.lineTo(dir?W:x,dir?x:H);ctx.lineWidth=1;ctx.strokeStyle=!n?'#457888':n%4?'#84c7e110':'#84c7e122';ctx.stroke()}}
 painted=[];
 items.map((o,i)=>[o,i,val(center(o),d)]).filter(t=>t[1]!==(draft&&draft.move)).sort((a,b)=>a[2]-b[2]).forEach(([o,i])=>render(o,i===selected&&!draft?1:0,i));
 if(draft){
  if(magnet){ctx.fillStyle='#82efcf';let seen=new Set;for(let s of spots){let x=Math.round(sx(s.mid)),y=Math.round(sy(s.mid)),key=x+':'+y;if(seen.has(key))continue;seen.add(key);ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill()}}
  let group=placement();for(let obj of group)render(obj,blocked(group)?2:draft.snapped?1:3)
 }
 $('scale').textContent=(view===0||view===1||view===4?'PRUA →':'ASSE X')+'   /   '+(unit*10).toFixed(0)+'%';
 $('legend').textContent=draft?(blocked(placement())?'Posizione occupata':draft.snapped?'● Aggancio trovato':magnet&&spots.length?'Punti verdi · tocca per agganciare':!DB[draft.o.k].a?'Aggancio non censito · griglia':'Posizione libera'):(items.length?items.length+' pezzi  ·  '+(selected<0?'Tocca un pezzo':'Trascina per spostare'):'Scegli un pezzo dal catalogo');
 let o=(draft&&draft.o)||items[selected];$('position').textContent=o?'X '+o.p[0]+'  Y '+o.p[1]+'  Z '+o.p[2]:'';
}
function fit(){
 W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;let low=[1e6,1e6,1e6],high=mul(low,-1);
 let set=draft?[...items,draft.o]:items;
 if(!set.length)set=fresh();
 for(let o of set){let p=center(o),m=dims(o);for(let i=0;i<3;i++){low[i]=Math.min(low[i],p[i]-m[i]/2);high[i]=Math.max(high[i],p[i]+m[i]/2)}}
 focus=mul(add(low,high),.5);unit=clamp(Math.min((W-82)/Math.max(14,high[idx(u)]-low[idx(u)]),(H-45)/Math.max(10,high[idx(v)]-low[idx(v)]))*.92,.05,30);redraw()
}
function switchView(i){view=i;[,u,v,d]=V[i];document.querySelectorAll('#cards canvas').forEach(c=>{if(c.repaint)c.repaint()});$('views').innerHTML=V.map(([n],j)=>'<button class="'+(i===j?'on':'')+'" onclick="switchView('+j+')">'+n+'</button>').join('');fit();refresh()}
function zoom(f){unit=clamp(unit*f,.05,120);redraw()}
$('plus').onclick=()=>zoom(1.3);$('minus').onclick=()=>zoom(1/1.3);$('fit').onclick=fit;
if(window.ResizeObserver)new ResizeObserver(fit).observe(cv);else window.addEventListener('resize',fit);
const family=new Map;
for(let [k,x] of Object.entries(DB)){
 x.n=x.n.replace(/\b(i|ii|iii)$/i,s=>s.toUpperCase()).replace(/\b(vipera|ambasciatore|calabrone|mantide|thunderbird|titano|soldato|legionario|mitragliere)\b/gi,s=>s[0].toUpperCase()+s.slice(1));
 if(k.startsWith('STR_E_')&&x.n===k)x.n='Coperchio carburante argonauta';
 if(k.startsWith('STR_AA_')&&x.n===k)x.n='Aletta aeron · angolo';
 const id=x.g+':'+x.n;if(!family.has(id))family.set(id,[]);family.get(id).push(k);x.family=family.get(id);
}
$('cat').innerHTML='<option value="">Tutte le categorie</option>'+GROUPS.map((n,i)=>'<option value="'+i+'">'+n+' ('+Object.values(DB).filter(x=>x.g===i).length+')</option>').join('');
$('cat').value='0';$('cat').onchange=()=>{$('search').value='';catalog()};$('search').oninput=()=>{if($('search').value)$('cat').value='';catalog()};
function catalog(){
 let q=$('search').value.trim().toLowerCase().replace(/^b_/,''),cat=$('cat').value,root=$('cards');obs.disconnect();root.innerHTML='';let total=0;
 for(let keys of family.values()){
  let k=keys.find(k=>(cat===''||DB[k].g===+cat)&&(DB[k].n+' '+k).toLowerCase().includes(q));if(!k)continue;
  if(!q)k=keys.find(j=>j.endsWith('_N'))||keys[0];
  let x=DB[k],b=document.createElement('button');total++;b.dataset.k=k;
  b.innerHTML='<canvas width="112" height="112"></canvas><span>'+esc(x.n.replace('Abitacolo di classe ','').replace('Cabina di classe ','Cabina '))+'<small>'+k+(keys.length>1?' · '+keys.length+' var.':'')+(x.src!==k?' ≈':'')+'</small></span>';
  root.appendChild(b);let thumb=b.firstChild;
  thumb.dataset.key=k;obs.observe(thumb);b.addEventListener('pointerdown',()=>b.skip=false,true);b.onclick=()=>{if(!b.skip)begin(k);b.skip=false};thumb.onpointerdown=e=>cardStart(e,k)
 }
 $('count').textContent=total+' gruppi';root.scrollTop=0;if(!total)root.textContent='Nessun risultato'
}
const obs=new IntersectionObserver(entries=>{for(let e of entries)if(e.isIntersecting){
 let c=e.target,k=c.dataset.key,im=new Image;im.src='p/'+DB[k].src+'.png';let paint=()=>{let n=im.naturalWidth/3;if(!n)return;let g=c.getContext('2d');let [side,a,b,f,h]=axes(part(k));
 g.clearRect(0,0,112,112);g.save();g.translate(56,56);g.transform(a,b,f,h,0,0);
 g.drawImage(im,n*idx(side),side<0?n:0,n,n,-56,-56,112,112);g.restore();c.dataset.view=view
 };c.repaint=paint;if(im.complete)paint();else im.addEventListener('load',paint,{once:true});obs.unobserve(c)
}});
function sockets(o){
 return (PORTS[DB[o.k].a]||[]).map(([p,m,ins,outs])=>({pos:add(o.p,trans(o.r,p)),mat:o.r.map(a=>mul(m[idx(a)],sg(a))),ins,outs}))
}
function same(a,b){return a.k===b.k&&dist(a.p,b.p)<.02&&a.r.join()==b.r.join()}
function blocked(group){return group.some(o=>items.some((b,i)=>i!==draft.move&&same(o,b)))}
function suggest(){
 spots=[];if(!draft||!magnet)return;
 let o=draft.o,ports=sockets({...o,p:[0,0,0]}),seen=new Set;
 if(!ports.length)return;
 items.forEach((b,i)=>{
  if(i===draft.move)return;
  for(let a of sockets(b))for(let t of ports){
   if(!a.outs.some(s=>t.ins.includes(s))&&!a.ins.some(s=>t.outs.includes(s)))continue;
   if(!a.mat.every((row,j)=>row.every((x,l)=>abs(x-(l===1?1:-1)*t.mat[j][l])<.001)))continue;
   let p=clean(sub(a.pos,t.pos));let id=p.join();if(seen.has(id))continue;seen.add(id);
   let check={...o,p};if(blocked([check]))continue;
   let mid=center(check);
   if(items.some((q,j)=>j!==draft.move&&dist(center(q),mid)<.4))continue;
   spots.push({p,mid,i})
  }
 });
}
function nearest(ref,auto=false){
 let o=draft.o,ideal=center({...o,p:ref}),best=Infinity,spot;
 for(let s of spots){let del=sub(s.mid,ideal),xy=Math.hypot(val(del,u),val(del,v)),z=abs(val(del,d)),score=xy+z*(auto?1:.28);
  if(auto&&selected>=0&&s.i!==selected)score+=500;
  if((auto||xy*unit<Math.max(28,unit*2.7))&&score<best){best=score;spot=s}
 }
 o.p=spot?spot.p.slice():ref;draft.snapped=!!spot;redraw()
}
function placeAt(x,y,offset=[0,0]){
 let o=draft.o,p=o.p.slice(),q=trans(o.r,DB[o.k].shape[0]);
 for(let [a,n] of [[u,(x-offset[0]-W/2)/unit],[v,(y-offset[1]-H/2)/unit]])p[idx(a)]=round(Math.round((focus[idx(a)]+sg(a)*n-q[idx(a)])/tick)*tick);
 nearest(p)
}
function twin(o){
 let p=o.p.slice();p[0]*=-1;
 let k=o.k.endsWith('_R')?o.k.slice(0,-2):o.k+'_R';
 if(DB[k]&&abs(o.r[0])===1)return part(k,p,o.c,o.r.slice());
 return part(o.k,p,o.c,o.r.map((a,j)=>j?-0+a:-a))
}
function placement(){let o=draft.o;return mirror&&abs(center(o)[0])>.1?[o,twin(o)]:[o]}
function begin(k,move=-1,dup=false){
 let base=items[move],o=base?copy(base):part(k,focus.map(x=>Math.round(x/3)*3));
 if(base&&dup)o.p[idx(u)]+=6*sg(u);
 if(!items.length)o.p=[0,0,0];
 draft={o,move:dup?-1:move,snapped:false};
 suggest();if(move<0||dup)nearest(o.p,true);
 if(narrow()&&!draggingCard)shelf(false);
 refresh();if(sx(center(o))<10||sx(center(o))>W-10||sy(center(o))<10||sy(center(o))>H-10)fit();
 if(DB[k].src!==k)msg('Sagoma indicativa · '+k)
}
function cancel(){draft=null;refresh()}
function commit(){
 if(!draft)return;
 let group=placement();if(blocked(group)){msg('Pezzo identico già presente');return}
 if(items.length+group.length-(draft.move>=0)>600){msg('Limite del progetto · 600 pezzi');return}
 record();if(draft.move>=0)items.splice(draft.move,1);
 selected=items.length;items.push(...group);draft=null;persist();refresh()
}
function cycle(){
 if(!spots.length){msg('Nessun aggancio per questa rotazione');return}
 let sorted=spots.slice().sort((a,b)=>(b.i===selected)-(a.i===selected)||a.i-b.i);
 let n=sorted.findIndex(s=>dist(s.p,draft.o.p)<.01);draft.o.p=sorted[(n+1)%sorted.length].p.slice();draft.snapped=true;redraw()
}
function spin(){
 let r=draft.o.r,a=r[idx(u)],b=r[idx(v)];r[idx(u)]=-b*sg(u*v);r[idx(v)]=a*sg(u*v);suggest();nearest(draft.o.p)
}
function step(axis,q){let o=draft.o;o.p[idx(axis)]=round(o.p[idx(axis)]+q*tick*sg(axis));draft.snapped=spots.some(s=>dist(s.p,o.p)<.02);redraw()}
function toggleMirror(){mirror=!mirror;refresh();if(mirror)msg('Copia speculare rispetto a X = 0')}
function button(name,fn,cls='',title=''){let btn=document.createElement('button');btn.textContent=name;btn.onclick=fn;btn.className=cls;btn.title=title||name;$('tools').append(btn);return btn}
function refresh(){
 let bar=$('tools');bar.textContent='';
 $('project').textContent=doc.name+' ▾';$('undo').disabled=!history.length;$('redo').disabled=!future.length;
 let o=(draft&&draft.o)||items[selected],x=o&&DB[o.k];
 $('label').textContent=o?x.n+' · '+o.k+(o.k!==x.src?' ≈':'')+(!x.a?' · libero':''):'Officina  /  '+V[view][0]+'  ·  '+(items.length?'Tocca di nuovo per selezionare sotto':'Inizia da una cabina');
 if(draft){
 button(draft.move>=0?'Sposta':'Posa',commit,'ok');button('×',cancel,'warn','Annulla posa');
 button('↻ 90°',spin);button('Agganci',()=>{magnet=!magnet;suggest();nearest(o.p);refresh()},magnet?'on':'');
 if(magnet&&spots.length)button('Prossimo',cycle);
 button('Specchio',toggleMirror,mirror?'on':'');
 button('Regola',adjust);
 if(x.family.length>1)button('Varianti '+x.family.length,variants);
 button('Tinta',palette)
 }else{
 button('＋ Catalogo',()=>shelf($('shelf').classList.contains('hide')),'ok');
 if(o){
 button('Muovi',()=>begin(o.k,selected));button('Duplica',()=>begin(o.k,selected,true));button('Tinta',palette);
 if(x.family.length>1)button('Varianti',variants);
 button('Elimina',()=>{record();items.splice(selected,1);selected=-1;persist();refresh()},'warn');
 button('Deseleziona',()=>{selected=-1;refresh()})
 }else{
 button('Nuova nave',()=>nameBox('new'));button('Progetti',projects);button('Guida',help)
 }}
 redraw()
}
function variants(){
 let o=(draft&&draft.o)||items[selected];box('Varianti · '+DB[o.k].n,'<div class="row">'+DB[o.k].family.map(k=>'<button class="'+(k===o.k?'on':'')+'" onclick="variant(\''+k+'\')">'+k+'</button>').join('')+'</div><p>Le sigle distinguono forma, lato e orientamento. Controlla la sagoma prima di posarla.</p>')
}
function variant(k){if(!draft)begin(items[selected].k,selected);draft.o.k=k;suggest();nearest(draft.o.p);closeBox();refresh()}
function adjust(){
 box('Regola posizione','<div id="coords"></div><div class="row"><label>Passo </label><select id="grid">'+[.25,.5,1.5,3,6].map(n=>'<option '+(tick===n?'selected':'')+'>'+n+'</option>').join('')+'</select></div>'+['X · larghezza','Y · altezza','Z · lunghezza'].map((n,i)=>'<div class="row"><b>'+n+'</b><i></i><button onclick="nudge('+(i+1)+',-1)">−</button><button onclick="nudge('+(i+1)+',1)">＋</button></div>').join('')+'<button class="ok" onclick="closeBox()">Torna al disegno</button>');
 $('grid').onchange=()=>tick=+$('grid').value;nudge(1,0)
}
function nudge(a,q){step(a,q);$('coords').textContent=draft.o.p.join('   /   ')}
function palette(){
 let o=(draft&&draft.o)||items[selected];box('Verniciatura','<div class="row">'+colors.map((c,j)=>'<button aria-label="Colore '+j+'" class="swatch '+(j===o.c?'selected':'')+'" style="background:'+c+'" onclick="tint('+j+')"></button>').join('')+'</div>')
}
function tint(j){if(!draft)record();((draft&&draft.o)||items[selected]).c=j;if(!draft)persist();closeBox();redraw()}
let pointers=new Map,gesture=null;
function pt(e){let r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
let draggingCard=false;function cardStart(e,k){
 if(e.button!==0)return;let b=e.currentTarget,drag=false;
 b.setPointerCapture(e.pointerId);
 b.onpointermove=ev=>{
 let [x,y]=pt(ev);
 if(!drag&&ev.clientX-e.clientX>24){drag=true;b.parentElement.skip=true;draggingCard=true;begin(k);draggingCard=false;if(narrow()){$('shelf').style.opacity='.22'}}
 if(drag)placeAt(x,y)
 };
 b.onlostpointercapture=()=>{b.onpointermove=null;b.onlostpointercapture=null;if(drag){$('shelf').style.opacity='';if(narrow()&&!draggingCard)shelf(false);}}
}
cv.onpointerdown=e=>{
 if(narrow()&&!$('shelf').classList.contains('hide')){shelf(false);return}
 let p=pt(e);cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);
 if(pointers.size>=2){gesture={pinch:true,l:dist(...pointers.values()),unit};return}
 let ids=hit(...p),target=ids[0],mid=draft?center(draft.o):items[target]?center(items[target]):null;
 gesture={p,focus:focus.slice(),ids,target,offset:mid?[p[0]-sx(mid),p[1]-sy(mid)]:[0,0],active:!!draft};
};
cv.onpointermove=e=>{
 let g=gesture;if(!pointers.has(e.pointerId)||!g)return;
 let p=pt(e);pointers.set(e.pointerId,p);
 if(g.pinch){if(pointers.size===2)unit=clamp(g.unit*dist(...pointers.values())/Math.max(1,g.l),.05,120);redraw();return}
 if(!g.drag&&dist(p,g.p)<6)return;
 if(!g.drag&&!draft&&g.target!==undefined&&selected===g.target)begin(items[selected].k,selected);
 g.drag=true;
 if(draft)placeAt(...p,g.active?[0,0]:g.offset);
 else{for(let [a,i] of [[u,0],[v,1]])focus[idx(a)]=g.focus[idx(a)]-(p[i]-g.p[i])*sg(a)/unit;redraw()}
};
cv.onpointerup=e=>{
 pointers.delete(e.pointerId);let g=gesture;if(g&&!g.pinch&&!g.drag&&draft)placeAt(...pt(e));if(g&&!g.pinch&&!g.drag&&!draft){selected=g.ids.length?g.ids[(g.ids.indexOf(selected)+1)%g.ids.length]:-1;refresh()}
 if(!pointers.size)gesture=null
};
cv.onpointercancel=e=>{pointers.delete(e.pointerId);gesture=null};
cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.87:1.15)};
function projects(){
 box('Hangar · progetti locali','<div class="row"><button class="ok" onclick="nameBox(\'new\')">Nuova</button><button onclick="nameBox(\'clone\')">Duplica</button><button onclick="nameBox(\'rename\')">Rinomina</button></div>'+store.docs.map((b,i)=>'<div class="entry"><span>'+esc(b.name)+'<small>'+b.items.length+' pezzi</small></span><button onclick="loadDoc('+i+')" class="'+(store.active===i?'on':'')+'">'+(store.active===i?'Attuale':'Apri')+'</button></div>').join('')+'<h4>File di progetto</h4><div class="row"><button onclick="saveFile()">Esporta JSON</button><button onclick="readFile()">Importa JSON</button><button onclick="openDemo()">Copia Atlante</button></div><p>Salvataggio automatico delle pose confermate. Esporta i progetti prima di disinstallare. Il formato è di PossShipyard.</p><button class="warn" onclick="removeDoc()">Elimina progetto attuale</button>')
}
function removeDoc(){box('Eliminare '+doc.name+'?','<p>Questa operazione è definitiva.</p><button onclick="projects()">Annulla</button> <button class="warn" id="remove">Elimina</button>');$('remove').onclick=()=>{store.docs.splice(store.active,1);if(!store.docs.length)store.docs.push({name:'Corvetta',items:[]});loadDoc(0)}}
function loadDoc(i){doc=store.docs[i];store.active=i;items=doc.items;history=[];future=[];draft=null;selected=-1;mirror=false;closeBox();persist();switchView(0)}
function create(name,parts){store.docs.push({name,items:parts});loadDoc(store.docs.length-1)}
function openDemo(){create('Atlante · Copia',viewsDemo())}
function nameBox(action){
 box(action==='rename'?'Rinomina':action==='clone'?'Duplica nave':'Nuova corvetta','<div class="row"><input id="name" maxlength="50" placeholder="Nome della nave"></div>'+(action==='new'?'<div class="row"><button class="ok" id="start">Parti dalla Vipera III</button><button id="empty">Foglio vuoto</button></div>':'<button class="ok" id="start">Salva</button>'));
 $('name').value=action==='new'?'Corvetta '+(store.docs.length+1):doc.name+(action==='clone'?' · Copia':'');
 let n=()=>$('name').value.trim().slice(0,50)||'Corvetta';
 $('start').onclick=()=>{if(action==='rename'){doc.name=n();persist();closeBox();refresh()}else create(n(),action==='clone'?copy(items):fresh())};
 if(action==='new')$('empty').onclick=()=>create(n(),[])
}
$('project').onclick=projects;
function saveFile(){let json=JSON.stringify({format:'PossShipyard1',name:doc.name,items});if(window.Yard)Yard.save(json);else{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download='PossShipyard.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}closeBox()}
function readFile(){if(window.Yard)Yard.open();else $('upload').click()}
$('upload').onchange=async e=>{let f=e.target.files[0];if(f)receive(f.size<500000?await f.text():'');e.target.value=''};
function receive(raw){
 try{let x=JSON.parse(raw);
 if(x.format!=='PossShipyard1'||!Array.isArray(x.items)||x.items.length>600)throw Error();
 let a=x.items.map(({k,p,c,r})=>{
 if(typeof k!=='string'||!Object.prototype.hasOwnProperty.call(DB,k)||!Array.isArray(p)||p.length!==3||!p.every(x=>Number.isFinite(x)&&abs(x)<5000)||!Array.isArray(r)||r.length!==3||!r.every(x=>Number.isInteger(x)&&abs(x)>=1&&abs(x)<=3)||new Set(r.map(abs)).size!==3||!Number.isInteger(c)||!colors[c])throw Error();
 return part(k,p,c,r)
 });
 create(String(x.name||'Importata').slice(0,50),a);msg('Copia importata')
 }catch{box('Importazione non riuscita','Seleziona un progetto JSON di PossShipyard valido, fino a 600 pezzi.')}
}
function inspect(i){selected=i;draft=null;closeBox();focus=center(items[i]);refresh()}
function partsList(){
 let map=new Map;items.forEach((o,i)=>{if(!map.has(o.k))map.set(o.k,[]);map.get(o.k).push(i)});
 box('Distinta · '+items.length+' pezzi','<p>'+map.size+' codici. Tocca il numero di un pezzo per individuarlo. ≈ indica una sagoma indicativa, libero indica la posa su griglia.</p>'+[...map].sort((a,b)=>DB[a[0]].g-DB[b[0]].g).map(([k,a])=>'<div class="entry"><span><b>'+a.length+' × </b>'+esc(DB[k].n)+'<small>'+k+(DB[k].src!==k?' ≈':'')+(!DB[k].a?' · libero':'')+'</small><div class="row">'+a.map(i=>'<button onclick="inspect('+i+')">#'+(i+1)+'</button>').join('')+'</div></span></div>').join(''))
}
$('list').onclick=partsList;
function help(){
 box('PossShipyard 1.1 · guida','<h4>01   Disegna</h4><p>Apri il menu del nome per creare una nave da zero o partire dalla Vipera III. Il progetto iniziale è un esempio modificabile. Per scorrere i pezzi trascina il testo. Per aggiungerne uno tocca la scheda o trascina la miniatura sul piano e conferma con Posa.</p><h4>02   Posiziona</h4><p>I punti verdi suggeriscono agganci per la rotazione attuale. Seleziona un supporto prima di aprire il catalogo per dargli precedenza. Usa Prossimo per scorrere le alternative. Regola sposta il pezzo su tre assi. Ruota di 90° nella vista attiva. Specchio aggiunge una copia rispetto al centro X = 0 e usa la variante opposta delle ali quando disponibile. Le copie restano indipendenti.</p><h4>03   Esplora</h4><p>Trascina il piano o avvicina due dita per lo zoom. Tocca più volte per selezionare un pezzo coperto. La distinta permette anche di selezionarlo per numero. Trascina un pezzo già selezionato per spostarlo. Le frecce annullano e ripetono. Le tinte sono indicative.</p><h4>04   Limiti</h4><p>Studio indipendente per ricostruire a mano la nave. '+Object.keys(DB).length+' codici con varianti, '+Object.values(DB).filter(x=>x.a).length+' con dati di aggancio. I restanti usano la griglia. Moduli e corridoi Mitragliere e Legionario usano sagome analoghe (≈). Non verifica l’intero ingombro, i limiti di rotazione, le parti sbloccate o la validità in gioco. Nessuna modifica dei salvataggi di No Man’s Sky.</p><button id="credits">Fonti e licenze</button>');
 $('credits').onclick=()=>{box('Fonti e licenze','<pre id="lic"></pre>');$('lic').textContent=credits}
}
$('help').onclick=help;
shelf(!narrow());switchView(0);persist();
