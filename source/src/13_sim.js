// ---------- tune the physics: gravity, friction, bounce, weight, hand, drag, cloth, time, accuracy ----------
const SUBSTEPS = { low: 1, normal: 2, high: 4 };
const SIM_PRESETS = {
  real: { pG: 9.81, pF: 0.45, pB: 0.12, pW: 1, pH: 330, pD: 1, pCS: 1, pCW: 1, pCX: 0, slowmo: 1 },
  moon: { pG: 1.62 }, mars: { pG: 3.71 }, zerog: { pG: 0, pD: 0.4 }, bouncy: { pB: 0.85, pF: 0.3 }, ice: { pF: 0.02 }, heavy: { pW: 3 }, feather: { pW: 0.15, pD: 5, pCW: 0.4 }
};
const SIM_KEYS = ['pG', 'pF', 'pB', 'pW', 'pH', 'pD', 'pCS', 'pCW', 'pCX'];
const SIM_FMT = { pG: v => (+v).toFixed(2) + ' m/s²', pF: v => (+v).toFixed(2), pB: v => (+v).toFixed(2), pW: v => '×' + (+v).toFixed(2), pH: v => Math.round(v) + ' N', pD: v => '×' + (+v).toFixed(1), pCS: v => (+v).toFixed(2), pCW: v => '×' + (+v).toFixed(2), pCX: v => Math.round(v * 100) + '%' };
for (const cm of world.contactmaterials) { cm.baseF = cm.friction; cm.baseR = cm.restitution; }
function applySim() {
  world.gravity.set(0, -S.pG, 0); SIM.g = S.pG; SIM.clothW = S.pCW; SIM.clothStiff = S.pCS; SIM.clothStretch = S.pCX; HAND_FORCE = S.pH;
  const fk = S.pF / 0.45; world.defaultContactMaterial.friction = S.pF; world.defaultContactMaterial.restitution = S.pB;
  for (const cm of world.contactmaterials) { cm.friction = Math.max(0, cm.baseF * fk); cm.restitution = Object.values(CM).includes(cm) ? Math.max(cm.baseR, S.pB) : clamp(cm.baseR + (S.pB - 0.12), 0, 0.97); }
  world.solver.iterations = { low: 8, normal: 12, high: 20 }[S.pAcc] || 12;
  for (const o of DYN) { const b = o.body; const m = o.baseMass * S.pW; if (Math.abs(b.mass - m) > 1e-6) { b.mass = m; b.updateMassProperties(); } b.linearDamping = clamp(o.baseLD * S.pD, 0, 0.99); if (o.inWorld) b.wakeUp(); }
  for (const c of cloths) { c.sleep = false; c.still = 0; }
}
function syncSimUI() {
  for (const k of SIM_KEYS) { $(k).value = S[k]; $('o_' + k).textContent = SIM_FMT[k](S[k]); }
  $('pPreset').value = S.pPreset; $('pAcc').value = S.pAcc; syncUI('slowmo');
}
for (const k of SIM_KEYS) $(k).addEventListener('input', e => { S[k] = +e.target.value; S.pPreset = 'custom'; $('pPreset').value = 'custom'; $('o_' + k).textContent = SIM_FMT[k](S[k]); applySim(); saveSettings(); });
$('pPreset').onchange = e => { const p = e.target.value; S.pPreset = p; if (p !== 'custom') { Object.assign(S, SIM_PRESETS.real, SIM_PRESETS[p]); } syncSimUI(); applySim(); saveSettings(); toast({ real: 'Real world', moon: 'Moon gravity', mars: 'Mars gravity', zerog: 'Zero gravity: things float', bouncy: 'Everything bounces', ice: 'Slippery as ice', heavy: 'Everything is heavy', feather: 'Light as a feather', custom: 'Custom' }[p]); };
$('pAcc').onchange = e => { S.pAcc = e.target.value; applySim(); saveSettings(); };
$('pReal').onclick = () => { $('pPreset').value = 'real'; $('pPreset').onchange({ target: $('pPreset') }); };
syncSimUI(); applySim();
