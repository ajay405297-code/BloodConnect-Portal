const $ = (s) => document.querySelector(s);
const groups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
async function api(url, options={}) {
  const response = await fetch(url, { headers: {"Content-Type":"application/json"}, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
function toast(message) { const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2800); }
function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
async function loadStats() {
  const [donors, requests] = await Promise.all([api("/api/donors"), api("/api/requests")]);
  $("#donorCount").textContent=donors.length; $("#requestCount").textContent=requests.length;
  renderDonors(donors); renderRequests(requests);
}
function renderDonors(donors) {
  const root=$("#donorResults");
  if (!donors.length) { root.innerHTML='<p class="empty">No available donors match this search. Try another city or blood group.</p>'; return; }
  root.innerHTML=donors.map(d=>`<article class="donor-card"><span class="blood-tag">${escapeHtml(d.blood_group)}</span><h3>${escapeHtml(d.name)}</h3><p>Age: ${d.age}</p><p>Location: ${escapeHtml(d.city)}</p><p>Contact the donor through the details provided during registration or ask the project administrator.</p></article>`).join("");
}
function renderRequests(requests) {
  const root=$("#requestResults");
  if (!requests.length) { root.innerHTML='<p class="empty">No requests submitted yet.</p>'; return; }
  root.innerHTML=requests.map(r=>`<article class="request-card"><div><h3>${escapeHtml(r.blood_group)} · ${escapeHtml(r.patient)}</h3><p>${escapeHtml(r.hospital)}, ${escapeHtml(r.city)} · ${r.units} unit(s)</p><p>Urgency: ${escapeHtml(r.urgency)}</p></div><span class="status">${escapeHtml(r.status)}</span></article>`).join("");
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
$("#searchForm").addEventListener("submit", async e=>{
  e.preventDefault();
  try { const params=new URLSearchParams(); if($("#searchGroup").value) params.set("bloodGroup",$("#searchGroup").value); if($("#searchCity").value.trim()) params.set("city",$("#searchCity").value.trim()); renderDonors(await api("/api/donors?"+params)); }
  catch(err) { toast(err.message); }
});
$("#donorForm").addEventListener("submit", async e=>{
  e.preventDefault(); const msg=$("#donorMessage"); msg.textContent="";
  try { const result=await api("/api/donors",{method:"POST",body:JSON.stringify(formObject(e.currentTarget))}); msg.textContent=result.message; e.currentTarget.reset(); toast(result.message); await loadStats(); }
  catch(err) { msg.textContent=err.message; }
});
$("#requestForm").addEventListener("submit", async e=>{
  e.preventDefault(); const msg=$("#requestMessage"); msg.textContent="";
  try { const result=await api("/api/requests",{method:"POST",body:JSON.stringify(formObject(e.currentTarget))}); msg.textContent=result.message; e.currentTarget.reset(); toast(result.message); await loadStats(); }
  catch(err) { msg.textContent=err.message; }
});
loadStats().catch(()=>toast("Could not connect to the server. Start the project using npm start."));
