const chrome=require('@sparticuz/chromium'),pw=require('playwright'),assert=require('node:assert/strict');
(async()=>{
let b=await pw.chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args});
try{
let p=await b.newPage({viewport:{width:850,height:392},hasTouch:true,isMobile:true});let errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000)
await p.addInitScript(()=>{delete Element.prototype.replaceChildren});
await p.goto('file://'+process.cwd()+'/assets/index.html');
let e=fn=>p.evaluate(fn), tap=sel=>p.tap(sel);
await p.waitForFunction(()=>painted.length===55&&painted.every(o=>o.im));
console.log('Catalogo',await e(()=>[Object.keys(DB).length,Object.keys(DB).filter(k=>!!DB[k].a).length,family.size]));
for(let i=0;i<5;i++){
 await tap('#views button:nth-child('+(i+1)+')');await p.waitForFunction(()=>painted.length===55&&painted.every(o=>o.im));assert.equal(await e(()=>view),i);
 await p.waitForFunction(()=>document.querySelector('[data-k="COK_A"] canvas').dataset.view===String(view));
 await p.waitForFunction(()=>img('COK_A').naturalWidth>0);
 assert(await e(()=>{
 let c=document.querySelector('[data-k="COK_A"] canvas'), ref=document.createElement('canvas'),g=ref.getContext('2d'),im=img('COK_A');
 if(!im.naturalWidth)return false;
 ref.width=ref.height=112;let n=im.naturalWidth/3;
 let [x,y,a,b]=[[1,0,1,-1],[0,1,1,1],[2,0,1,1],[2,1,-1,1],[1,1,1,1]][view];
 g.translate(56,56);g.scale(a,b);g.drawImage(im,x*n,y*n,n,n,-56,-56,112,112);
 return c.toDataURL()===ref.toDataURL()
 }));
 await p.screenshot({path:'qa'+i+'.png'})
}
let html=await p.locator('#canvas').boundingBox(),card=await p.locator('[data-k="COK_A"] canvas').boundingBox();
await p.mouse.move(card.x+12,card.y+14);await p.mouse.down();await p.mouse.move(html.x+100,html.y+100,{steps:9});
let before=await e(()=>draft.o.p);await p.mouse.up();assert.deepEqual(await e(()=>draft.o.p),before);await tap('#tools button:nth-child(2)');
await tap('#project');await p.getByText('Nuova',{exact:true}).tap();await tap('#start');await p.selectOption('#cat','1');await tap('[data-k=HAB_C]');assert.equal(await e(()=>draft.snapped),true);await tap('#tools .ok');assert.deepEqual(await e(()=>items[1].p),[0,0,-6]);
await p.fill('#search','WNG_D');await tap('[data-k=WNG_D]');console.log('Wings',await e(()=>[draft,spots.length,placement()]));await p.getByText('Specchio',{exact:true}).tap();await tap('#tools .ok');assert.equal(await e(()=>items.length),4);await tap('#undo');assert.equal(await e(()=>items.length),2);await tap('#redo');assert.equal(await e(()=>items.length),4);
let saved=await e(()=>JSON.stringify({name:'Test',items,format:'PossShipyard1'}));
await p.reload();assert.equal(await e(()=>items.length),4);
await p.evaluate(s=>receive(s),saved);assert.equal(await e(()=>doc.name),'Test');
await e(()=>receive('bad'));assert.equal(await e(()=>items.length),4);await tap('#bar button');
await p.setViewportSize({width:385,height:810});await e(()=>shelf(false));await tap('#tools button');await p.fill('#search','vipera iii');await tap('[data-k=COK_C6]');assert.equal(await e(()=>draft.o.k),'COK_C6');await tap('#tools button:nth-child(3)');assert.notDeepEqual(await e(()=>draft.o.r),[1,2,3]);await tap('#tools .ok');
console.log(await e(()=>[items.length,document.body.scrollWidth,cv.clientHeight,doc.name]));
await p.tap('#list');await p.locator('#body button').first().tap();assert.ok(await e(()=>selected>=0));console.log('errors',errors);assert.equal(errors.length,0);
}finally{await b.close()}})()
