// Gruglin Summongineering: Shared helpers and constants used by every other script.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
const VERSION='1.13.1';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
// Test mode (?test in the URL, used by tests/index.html): its own save key, so tests never touch a player's save.
// Save format version: raise it and add a step to migrate() in js/save.js when the save shape changes.
const SAVE_V=7;
const TEST=/[?&]test\b/.test(location.search);
// Board effects default: Calm when the device asks for reduced motion (notes/board.md "Board effects").
const defaultFx=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches?'calm':'full'}catch(e){return'full'}};
const SAVEKEY=TEST?'grublin-save-test':'grublin-save-v1';
