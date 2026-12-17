// Gruglin Summongineering: The frame loop and boot. Loaded last.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== LOOP =================== */
function frame(now){const dt=Math.min(.1,(now-lastT)/1000);lastT=now;time+=dt;
  update(dt);tickFX(dt);if(D&&!B)delveTick(dt);if(B){boardStep(dt);boardRender();fxRender()}else if(D)delveRender();else if(!pageCovers())hubRender();
  hudT+=dt;if(hudT>.1){hudT=0;updateHUD();if(!B&&!D)checkBuilds();if(dirtyUI&&sheetMode&&sheetMode!=='settings'&&sheetT>.6){renderSheet();sheetT=0;dirtyUI=false}}
  vigTick();
  sheetT+=dt;saveT+=dt;if(saveT>10){saveT=0;save()}
  requestAnimationFrame(frame)}
let hudT=0,sheetT=0,saveT=0;
// a page sheet as wide as the screen hides the village, so the village isn't drawn under it (PLAN_hub.md H2)
// G6: it keeps drawing while a page slides in or out (shSliding, js/trans.js)
function pageCovers(){const sh=$('#sheet');return!sh.hidden&&!shSliding()&&sh.classList.contains('page')&&sh.offsetWidth>=W-2}

/* =================== BOOT =================== */
function boot(){
  const loaded=loadSave(store.get(SAVEKEY));if(loaded)S=migrate(loaded);
  REGION=S.region||'hub';buildWorld();
  if(S.pos&&walk(Math.floor(S.pos.x),Math.floor(S.pos.y))){P.x=S.pos.x;P.y=S.pos.y}
  S.party=S.party.filter(g=>S.grubs.includes(g));
  // test mode skips screen transitions (G6), unless the page asks for them with ?trans
  if(TEST&&!/[?&]trans\b/.test(location.search))document.body.classList.add('notrans');
  resize();
  restoreTask(S.task);renderTray();icoWarm();
  if(!S.intro){showModal(`<img class="hero" src="${portrait('player',280)}" alt=""><h1><small>Gruglin</small>Summongineering</h1>
    <p>You are the <b>Summongineer</b>, the last Gruglin left in Hollowburrow. The warren was once loud and full, until the King's soldiers came and marched every other Gruglin away down the Bogroad. You were the only one they missed.</p>
    <p>The burrows stand empty, but the Summoning Circle still hums, and the spirits of the Gruglins who lived and died here still answer it. Gather, refine and fight to collect what the Circle needs, then call those spirits back as companions. Each one brings a passive bonus and an active ability.</p>
    <p class="small muted">Pick a skill from the tray at the bottom, then tap Train and ${esc(meWho())} gets to work. ${esc(meWho(1))} keeps working while you're away.</p>
    <button class="btn" data-act="begin">Begin</button>`)}
  else if(loaded&&loaded.t){catchUp((Date.now()-loaded.t)/1000,true)}
  // island saves (v1.5 and older) get a one-time note about the new hub (PLAN_hub.md H1)
  if(S.intro&&S.hubNews&&$('#modal').hidden)showHubNews();
  // a delve that was open when the app closed resumes on the same turn (one stepped out of waits at the door)
  if(S.intro&&S.delve&&!S.delve.out)delveResume(S.delve);
  // an old save is asked "Who are you?" once, after any away or welcome-home box and not in a delve (js/me.js)
  meAskPump();
  addEventListener('resize',()=>resize());
  requestAnimationFrame(t=>{lastT=t;requestAnimationFrame(frame)});
  window.__G={makeIcon(sz,mask){const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');const g=x.createRadialGradient(sz/2,sz*.42,sz*.05,sz/2,sz/2,sz*.75);g.addColorStop(0,'#3b5a40');g.addColorStop(1,'#14201a');x.fillStyle=g;x.fillRect(0,0,sz,sz);
    x.save();x.translate(sz/2,sz*.78);x.scale(1,.42);x.strokeStyle='rgba(185,140,255,.85)';x.lineWidth=sz*.02;x.beginPath();x.arc(0,0,sz*.36,0,7);x.stroke();x.lineWidth=sz*.008;x.beginPath();for(let k=0;k<=5;k++){const a=k*Math.PI*4/5-Math.PI/2;x.lineTo(Math.cos(a)*sz*.3,Math.sin(a)*sz*.3)}x.stroke();x.restore();
    const s=sz/(mask?78:72);x.translate(sz/2,sz*(mask?.76:.82));drawGruglin(x,0,0,s,{skin:'#7fbf4d',body:'#5b3f8c',player:1,dir:1,seed:1},0.6);return c.toDataURL('image/png')},
    // test hooks (tests/index.html, notes/testing.md)
    get B(){return B},/* character (C1) */meOf,meLook,setMe,PLOOKS,PSKINS,/* music (M1) */M,SONGS,musicEvents,musicCheck,musicPump,musicSync,musicTap,musicVis,musicWant,/* transitions (G6) */get sheetArg(){return sheetArg},shSliding,shStop,irisStop,TR,closeSheet,/* delves D5 */DPOOL,DHPM,DTUNE,/* delves D4 */GRUBS,dHUD,DTH,DTRAP,DBOONS,DPOW,DGLASS,DOBL,dLampMax,dPower,dBoonPick,dBoonClear,dStepOn,dThing,dShows,dSpot,dUsed,dThingCard,recHidden,DELVE_ITEMS,ITEMS,ELN,changelogHTML,bPick,/* delves (D1, D2, D3) */get D(){return D},DFLOORS,DLAMP,DBOSS,delveOpen,delveResume,enterDelve,dropDelve,dStairs,dDeeper,dHome,dEnd,dStepOut,dQuitAsk,dSer,checkBuilds,doorMoment,bTier,BUILD_BY,V,get tipQ(){return tipQ},get curTip(){return curTip},tip,pumpTips,mapPins,dEnc,DENC,DSKIRM,dSkirmEnd,delveAfterBoard,maxHP,openDelve,closeDelve,delveGen,delveLoad,delveAct,delveTap,delveWalkTo,delveTick,delveRender,dBfs,DCOLS,DROWS,/* Phase 4 */WEAK,bElMult,bEnemyAttack,bComboTip,defaultFx,fxLaunch,bRush,bRushOn,FOCUS_STARS,bCombo,/* test hooks (Phase 3) */bHUD,migrate,SAVE_V,bBestMove,FOCUS_MOVES,NODES,FOES,openCraft,bAllMoves,openBattle,openFocus,boardStep,bTrySwap,bFindMove,bUseSpirit,bClose,LUCKf:()=>LUCK,spawnLucky,collectLucky,get S(){return S},P,get task(){return task},get foes(){return foes},get REGION(){return REGION},startRestore,clearRootway,addBond,bondLv,maxHit,pDef,combatLvl,OBJ,update,useActive,startNode,startRecipe,startFight,startSummon,catchUp,give,addXP,RECIPES,openSheet,lv,save,/* hub (H1) */trainNode,trainRecipe,huntFoe,callSpirit,setRegion,openSkill,hubTap,/* G3 */HTAP,SPT,HDEC,HSQ,HTAG,HPP,HSHUT,HWAVE,hubSq,hubFlush,hubShut,get hubPend(){return hubPend},get meTapT(){return meTapT},get meWaveT(){return meWaveT},get meCheerT(){return meCheerT},get time(){return time},set time(v){time=v},hubAct,hubRender,currentGoal,deepFound,BURROWS,V,get HIT(){return HIT},get sheetMode(){return sheetMode},closeSheet,playNow,/* hub (H2) */vigTick,get vigDraws(){return vigDraws},get hubDraws(){return hubDraws},pageCovers,vigPick,vJob,jobPop,get JOBPOP(){return JOBPOP},HOME,renderTray,/* hub (H3) */BUILDS,BUILD_BY,bTier,builtNow,checkBuilds,homeOf,rebuiltFrac,get VDRAWN(){return VDRAWN},get VSPOT(){return VSPOT},get vLabs(){return vLabs},get VFXB(){return VFXB},mapPins,mapGo,get banner(){return $('#banner').textContent},taskSkill,get trayOpen(){return trayOpen},set trayOpen(v){trayOpen=v;trayKey=''}};
}
boot();
// offline play when hosted (GitHub Pages); the claude.ai preview blocks service workers, so this quietly does nothing there
if(!TEST&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude\.ai|claudeusercontent/.test(location.host)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
