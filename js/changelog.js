// Gruglin Summongineering: the in-game changelog (Settings -> What's new). Newest first.
// Classic script; all js/ files share one top-level scope (notes/code.md).
// Player-facing lines only, and no spoilers: never name a foe, area or mechanic a new player hasn't unlocked.
'use strict';
const CHANGELOG=[
  {v:'1.3',d:'2026-12-14',t:'Boards that pay off',n:[
    'Matched tiles fly as icons to what they power: swords to the foe, shields to your block, hearts to your health, glowing motes to your spirits, and haul icons to your score.',
    'Bars change when the icons land, so you can see each match do its work.',
    'Gear that fires sends its own icon.',
    'A key under the battle board shows which tiles give which icon, and which tiles your gear enchants.',
    'Every material pops its own way and has its own sound. Big combos hit harder, with a short hit-stop.']},
  {v:'1.2',d:'2026-12-14',t:'Boards that feel good to touch',n:[
    'The tile you hold follows your finger, and its neighbour slides the other way. Let go early and they spring back.',
    'Swaps ease across. A swap that makes no match bumps and bounces home, and costs no move.',
    'Falling tiles squash as they land, and columns fall a beat apart.',
    'The hint comes after 5 seconds and wiggles the two tiles toward each other.']},
  {v:'1.1',d:'2026-12-14',t:'Play anywhere',n:[
    'The game has its own web page and installs to your home screen.',
    'Once opened, it works offline.']}
];
function changelogHTML(){return`<div class="seg" style="margin-bottom:8px"><button data-sheet="settings">‹ Settings</button></div>`+CHANGELOG.map(e=>`<div class="card"><div style="font-weight:700">v${e.v} · ${esc(e.t)}</div><div class="small muted">${e.d}</div><ul class="small" style="margin:6px 0 0;padding-left:18px">${e.n.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')}
