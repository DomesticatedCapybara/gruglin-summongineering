// Gruglin Summongineering: The frame loop and boot. Loaded last.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== LOOP =================== */
function frame(now){const dt=Math.min(.1,(now-lastT)/1000);lastT=now;time+=dt;
  update(dt);tickFX(dt);if(B){boardStep(dt);boardRender();fxRender()}else render();
  hudT+=dt;if(hudT>.1){hudT=0;updateHUD();if(dirtyUI&&sheetMode&&sheetMode!=='settings'&&sheetT>.6){renderSheet();sheetT=0;dirtyUI=false}}
  sheetT+=dt;saveT+=dt;if(saveT>10){saveT=0;save()}
  requestAnimationFrame(frame)}
let hudT=0,sheetT=0,saveT=0;

/* =================== BOOT =================== */
function boot(){
  const raw=store.get(SAVEKEY);let loaded=null;if(raw){try{loaded=JSON.parse(raw)}catch(e){}}
  if(loaded&&loaded.xp){S=Object.assign(fresh(),loaded);S.set=Object.assign(fresh().set,loaded.set||{});S.buff=Object.assign(fresh().buff,loaded.buff||{});for(const k of['beaten','foeStars','mastery','insp'])S[k]=S[k]||{};if(!loaded.beaten){const m={goo:'mudslug',thorn:'thornback',chitin:'grubcrab',pelt:'bramblewolf',heartwood:'rotstump',gnarlheart:'oldgnarl'};for(const[i,k]of Object.entries(m))if((S.got||{})[i])S.beaten[k]=1}
  if(loaded.xp&&loaded.xp.strength===undefined)S.xp.strength=loaded.xp.attack||0;for(const k of['bond','restored','seen','tick','cd'])S[k]=S[k]||{};if(S.region==='deep'&&!S.rootway)S.region='hub';for(const k of Object.keys(SKILLS))S.xp[k]=S.xp[k]||0}
  REGION=S.region||'hub';buildWorld();
  if(S.pos&&walk(Math.floor(S.pos.x),Math.floor(S.pos.y))){P.x=S.pos.x;P.y=S.pos.y}
  S.party=S.party.filter(g=>S.grubs.includes(g));syncComps();
  resize();buildGround();const[px,py]=iso(P.x,P.y,0);cam.x=px;cam.y=py-12;
  restoreTask(S.task);
  if(!S.intro){showModal(`<img class="hero" src="${portrait('player',280)}" alt=""><h1><small>Gruglin</small>Summongineering</h1>
    <p>You are the <b>Summongineer</b>, the last Gruglin left in Hollowburrow. The warren was once loud and full, until the King's soldiers came and marched every other Gruglin away down the Bogroad. You were the only one they missed.</p>
    <p>The burrows stand empty, but the Summoning Circle still hums, and the spirits of the Gruglins who lived and died here still answer it. Gather, refine and fight to collect what the Circle needs, then call those spirits back as companions. Each one brings a passive bonus and an active ability.</p>
    <p class="small muted">Tap the ground to walk. Tap a tree, rock, pond, patch, foe or workstation to work on it. Your Summongineer keeps working while you're away.</p>
    <button class="btn" data-act="begin">Begin</button>`)}
  else if(loaded&&loaded.t){catchUp((Date.now()-loaded.t)/1000,true)}
  addEventListener('resize',()=>resize());
  requestAnimationFrame(t=>{lastT=t;requestAnimationFrame(frame)});
  window.__G={makeIcon(sz,mask){const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');const g=x.createRadialGradient(sz/2,sz*.42,sz*.05,sz/2,sz/2,sz*.75);g.addColorStop(0,'#3b5a40');g.addColorStop(1,'#14201a');x.fillStyle=g;x.fillRect(0,0,sz,sz);
    x.save();x.translate(sz/2,sz*.78);x.scale(1,.42);x.strokeStyle='rgba(185,140,255,.85)';x.lineWidth=sz*.02;x.beginPath();x.arc(0,0,sz*.36,0,7);x.stroke();x.lineWidth=sz*.008;x.beginPath();for(let k=0;k<=5;k++){const a=k*Math.PI*4/5-Math.PI/2;x.lineTo(Math.cos(a)*sz*.3,Math.sin(a)*sz*.3)}x.stroke();x.restore();
    const s=sz/(mask?78:72);x.translate(sz/2,sz*(mask?.76:.82));drawGruglin(x,0,0,s,{skin:'#7fbf4d',body:'#5b3f8c',player:1,dir:1,seed:1},0.6);return c.toDataURL('image/png')},
    // test hooks (tests/index.html, notes/testing.md)
    get B(){return B},bHUD,bBestMove,FOCUS_MOVES,NODES,FOES,openCraft,bAllMoves,openBattle,openFocus,boardStep,bTrySwap,bFindMove,bUseSpirit,bClose,LUCKf:()=>LUCK,spawnLucky,collectLucky,get S(){return S},P,get task(){return task},get foes(){return foes},get REGION(){return REGION},travel,startRestore,clearRootway,addBond,bondLv,maxHit,pDef,combatLvl,OBJ,update,useActive,startNode,startRecipe,startFight,startSummon,catchUp,give,addXP,RECIPES,openSheet,lv,save,interact};
}
boot();
// offline play when hosted (GitHub Pages); the claude.ai preview blocks service workers, so this quietly does nothing there
if(!TEST&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude\.ai|claudeusercontent/.test(location.host)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
