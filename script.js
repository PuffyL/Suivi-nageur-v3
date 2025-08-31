// === CONFIG ===
const WEB_APP_URL = https://script.google.com/macros/s/AKfycbyCyimzMTWdSMFppdrH7LpLEdRuId2OVQ5KbOvdv_VnLIiz2Xyls5TOJKybLzr30rzT1g/exec
const COACH_EMAIL = ""; // optionnel

// === PWA Install Prompt ===
let deferredPrompt = null;
const installBtn = document.getElementById('installBtn');
const installStatus = document.getElementById('installStatus');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if(installBtn) installBtn.style.display = 'inline-block';
});

installBtn?.addEventListener('click', async () => {
  if(!deferredPrompt){ installStatus.textContent = "Déjà installée ou non éligible."; return; }
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  installStatus.textContent = outcome === 'accepted' ? "Installation lancée ✅" : "Installation annulée";
  deferredPrompt = null;
});

// === Helpers ===
const $ = (q) => document.querySelector(q);

function todayISO(){
  const d = new Date();
  const tzOff = d.getTimezoneOffset();
  const d2 = new Date(d.getTime() - tzOff*60000);
  return d2.toISOString().slice(0,10);
}

function computeSessionLoad(){
  const rpe = parseFloat($("#rpe").value || 0);
  const dur = parseFloat($("#durationMin").value || 0);
  $("#sessionLoad").value = Math.round(rpe * dur);
}

function computeWellnessScore(){
  const sleep = parseFloat($("#sleepHours").value || 0);
  const fatigue = parseFloat($("#fatigue").value || 0);
  const soreness = parseFloat($("#soreness").value || 0);
  const stress = parseFloat($("#stress").value || 0);
  const mood = parseFloat($("#mood").value || 0);
  // Normalisation sommeil (8h = 5/5)
  const sleepNorm = Math.min(10, Math.max(0, sleep));
  const sleepScore = Math.min(5, (sleepNorm / 8) * 5);
  const score = ((sleepScore + fatigue + soreness + stress + mood) / 25) * 100;
  $("#wellnessScore").value = Math.round(score);
}

function setStatus(msg, ok=false){
  const el = $("#status");
  el.textContent = msg;
  el.style.color = ok ? "#22c55e" : "#f59e0b";
}

// === Offline queue ===
const QUEUE_KEY = "swim_monitor_queue_v2";
function getQueue(){ try { return JSON.parse(localStorage.getItem(QUEUE_KEY)) || []; } catch(e){ return []; } }
function setQueue(arr){ localStorage.setItem(QUEUE_KEY, JSON.stringify(arr)); }

async function flushQueue(){
  const q = getQueue();
  if(!q.length || !WEB_APP_URL || WEB_APP_URL.includes("YOUR_WEB_APP_URL_HERE")) return;
  const remain = [];
  for(const payload of q){
    try{
      const res = await fetch(WEB_APP_URL, { method:"POST", mode:"cors", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) });
      if(!res.ok) throw new Error("HTTP "+res.status);
    }catch(err){
      remain.push(payload);
    }
  }
  setQueue(remain);
  if(remain.length===0 && q.length>0) setStatus("Synchronisation hors-ligne terminée ✅", true);
}

// Export CSV of locally saved entries
function exportCSV(){
  const q = getQueue();
  if(!q.length){ setStatus("Aucune entrée hors-ligne à exporter."); return; }
  const headers = Object.keys(q[0]);
  const rows = [headers.join(",")].concat(q.map(o => headers.map(h => JSON.stringify(o[h] ?? "")).join(",")));
  const blob = new Blob([rows.join("\n")], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "suivi_nageur_offline.csv"; a.click();
  URL.revokeObjectURL(url);
}

// Preserve name/team between sessions
function persistIdentity(){
  const name = localStorage.getItem("athleteName") || "";
  const team = localStorage.getItem("team") || "U14";
  if(name) $("#athleteName").value = name;
  $("#team").value = team;
  $("#athleteName").addEventListener("input", e => localStorage.setItem("athleteName", e.target.value));
  $("#team").addEventListener("input", e => localStorage.setItem("team", e.target.value));
}

// === Init ===
window.addEventListener("load", () => {
  $("#date").value = todayISO();
  ["rpe","durationMin"].forEach(id => $("#"+id).addEventListener("input", computeSessionLoad));
  ["sleepHours","fatigue","soreness","stress","mood"].forEach(id => $("#"+id).addEventListener("input", computeWellnessScore));
  $("#saveLocal").addEventListener("click", () => {
    const payload = collectPayload();
    const q = getQueue(); q.push(payload); setQueue(q);
    setStatus("Enregistré hors-ligne dans l'appareil. Sync auto plus tard.", true);
  });
  $("#exportCSV").addEventListener("click", exportCSV);
  $("#clearForm").addEventListener("click", () => { document.getElementById("monitoringForm").reset(); $("#date").value = todayISO(); computeSessionLoad(); computeWellnessScore(); });
  computeSessionLoad(); computeWellnessScore(); persistIdentity();
  setInterval(flushQueue, 5000);
});

function collectPayload(){
  return {
    athleteName: $("#athleteName").value.trim(),
    team: $("#team").value,
    date: $("#date").value,
    sessionType: $("#sessionType").value,
    durationMin: Number($("#durationMin").value || 0),
    rpe: Number($("#rpe").value || 0),
    sessionLoad: Number($("#sessionLoad").value || 0),
    sleepHours: Number($("#sleepHours").value || 0),
    fatigue: Number($("#fatigue").value || 0),
    soreness: Number($("#soreness").value || 0),
    stress: Number($("#stress").value || 0),
    mood: Number($("#mood").value || 0),
    wellnessScore: Number($("#wellnessScore").value || 0),
    painNotes: $("#painNotes").value.trim(),
    comments: $("#comments").value.trim(),
    coachEmail: COACH_EMAIL
  };
}

document.getElementById("monitoringForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = collectPayload();

  if(!payload.athleteName || !payload.date || isNaN(payload.rpe)){
    setStatus("Merci de remplir au minimum Nom, Équipe, Date et RPE."); return;
  }

  if(!WEB_APP_URL || WEB_APP_URL.includes("YOUR_WEB_APP_URL_HERE")){
    const q = getQueue(); q.push(payload); setQueue(q);
    setStatus("URL backend non configurée. Enregistré hors-ligne. Configure WEB_APP_URL dans script.js.", false);
    return;
  }

  try{
    const res = await fetch(WEB_APP_URL, { method:"POST", mode:"cors", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) });
    if(!res.ok) throw new Error("HTTP "+res.status);
    await res.json().catch(()=> ({}));
    setStatus("Envoyé avec succès ✅", true);
  }catch(err){
    const q = getQueue(); q.push(payload); setQueue(q);
    setStatus("Impossible d'envoyer (hors-ligne ?). Enregistré localement. Synchronisation auto.", false);
  }
});
