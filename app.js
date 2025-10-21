/* Simple data store using localStorage with seed data */
const STORE_KEY = "hsr_leads_v1";

const seedLeads = [
  {
    id: "L-1245", firstName: "Aarav", lastName: "Mehta", email: "aarav@example.com",
    phone: "+91 98765 43210", source: "facebook", status: "qualified", priority: "high",
    assignedTo: "sarah", createdAt: "2025-10-18T11:20:00+05:30",
    interest: "SUV", budget: "10-15", notes: "Interested in test drive this week.",
    activity: [
      { ts: "2025-10-21T10:30:00+05:30", text: "Status updated to Contacted" },
      { ts: "2025-10-20T15:45:00+05:30", text: "Called customer - no answer" },
      { ts: "2025-10-18T14:15:00+05:30", text: "Assigned to John Sales" },
      { ts: "2025-10-18T11:20:00+05:30", text: "Lead created from Facebook" }
    ]
  },
  {
    id: "L-1243", firstName: "Diya", lastName: "Sharma", email: "diya@sample.com",
    phone: "+91 99887 76655", source: "google", status: "contacted", priority: "medium",
    assignedTo: "john", createdAt: "2025-10-19T09:05:00+05:30",
    interest: "Sedan", budget: "5-10", notes: "Price sensitive; compare finance.",
    activity: [
      { ts: "2025-10-21T09:20:00+05:30", text: "Follow-up email sent" },
      { ts: "2025-10-19T09:05:00+05:30", text: "Lead created from Google Ads" }
    ]
  },
  {
    id: "L-1240", firstName: "Kabir", lastName: "Nair", email: "kabir@hsrmail.com",
    phone: "+91 90000 11122", source: "website", status: "converted", priority: "high",
    assignedTo: "emily", createdAt: "2025-10-17T16:40:00+05:30",
    interest: "Hatchback", budget: "under-5", notes: "Booked delivery for next week.",
    activity: [
      { ts: "2025-10-20T12:00:00+05:30", text: "Converted - sale closed" },
      { ts: "2025-10-17T16:40:00+05:30", text: "Lead created from Website" }
    ]
  }
];

function readLeads(){
  const raw = localStorage.getItem(STORE_KEY);
  if(!raw){
    localStorage.setItem(STORE_KEY, JSON.stringify(seedLeads));
    return [...seedLeads];
  }
  try { return JSON.parse(raw); } catch(e){ return [...seedLeads]; }
}

function writeLeads(leads){ localStorage.setItem(STORE_KEY, JSON.stringify(leads)); }

function genId(){
  const n = Math.floor(1000 + Math.random()*9000);
  return `L-${n}`;
}

function findLead(id){ return readLeads().find(l => l.id === id); }

function statusClass(s){
  return {
    "new":"s-new","contacted":"s-contacted","qualified":"s-qualified",
    "not-interested":"s-not-interested","converted":"s-converted"
  }[s] || "s-new";
}

function priorityClass(p){ return {"high":"p-high","medium":"p-medium","low":"p-low"}[p] || "p-low"; }

function sourceLabel(s){
  return {facebook:"Facebook", twitter:"Twitter", google:"Google Ads", website:"Website", event:"Event", referral:"Referral"}[s] || s;
}

function assignedLabel(a){
  return {john:"John Sales", sarah:"Sarah Johnson", mike:"Mike Chen", emily:"Emily Rodriguez","": "Unassigned"}[a] || a;
}

function fmtDate(iso){
  try{ return new Date(iso).toLocaleString(); }catch{ return iso; }
}

/* ------- Leads page helpers ------- */
function renderLeadsTable(){
  const tbody = document.querySelector("#leadsTableBody");
  if(!tbody) return;
  const q = (document.querySelector("#searchInput")?.value || "").toLowerCase();
  const fStatus = document.querySelector("#statusFilter")?.value || "";
  const fSource = document.querySelector("#sourceFilter")?.value || "";

  const leads = readLeads().filter(l=>{
    const hay = [l.id,l.firstName,l.lastName,l.email,l.phone].join(" ").toLowerCase();
    const okQ = !q || hay.includes(q);
    const okS = !fStatus || l.status === fStatus;
    const okSrc = !fSource || l.source === fSource;
    return okQ && okS && okSrc;
  }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));

  tbody.innerHTML = leads.map(l=>`
    <tr onclick="location.href='details.html?id=${encodeURIComponent(l.id)}'">
      <td>${l.id}</td>
      <td>${l.firstName} ${l.lastName}</td>
      <td>${l.email}<br><small>${l.phone}</small></td>
      <td>${sourceLabel(l.source)}</td>
      <td><span class="badge ${statusClass(l.status)}">${l.status.replace('-',' ')}</span></td>
      <td><span class="${priorityClass(l.priority)}">${l.priority}</span></td>
      <td>${assignedLabel(l.assignedTo || "")}</td>
      <td>${new Date(l.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join("");
}

/* ------- Details page helpers ------- */
function loadDetails(){
  const p = new URLSearchParams(location.search);
  const id = p.get("id");
  const l = findLead(id);
  const notFound = document.querySelector("#nf");
  if(!l){
    if(notFound) notFound.style.display = "block";
    return;
  }
  const set = (id,val)=>{ const el=document.getElementById(id); if(el) el.textContent = val; };
  set("dId", l.id);
  set("dName", `${l.firstName} ${l.lastName}`);
  set("dEmail", l.email);
  set("dPhone", l.phone);
  set("dSource", sourceLabel(l.source));
  set("dStatus", l.status);
  set("dPriority", l.priority);
  set("dAssigned", assignedLabel(l.assignedTo || ""));
  set("dDate", fmtDate(l.createdAt));
  set("dInterest", l.interest || "-");
  set("dBudget", l.budget || "-");
  const notes = document.getElementById("dNotes");
  if(notes) notes.textContent = l.notes || "-";

  const tl = document.getElementById("timeline");
  if(tl){
    tl.innerHTML = (l.activity || []).sort((a,b)=>new Date(b.ts)-new Date(a.ts))
      .map(a=>`
        <div class="tl-item">
          <div class="tl-date">${fmtDate(a.ts)}</div>
          <div>${a.text}</div>
        </div>
      `).join("");
  }

  document.getElementById("markQualified")?.addEventListener("click", ()=>{
    const all = readLeads();
    const idx = all.findIndex(x=>x.id===l.id);
    if(idx>-1){
      all[idx].status = "qualified";
      all[idx].activity = [{ts:new Date().toISOString(), text:"Status updated to Qualified"}, ...(all[idx].activity||[])];
      writeLeads(all);
      alert("Marked as Qualified");
      location.reload();
    }
  });
}

/* ------- Manage (Add) page helpers ------- */
function handleForm(){
  const form = document.getElementById("leadForm");
  if(!form) return;
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    const lead = {
      id: genId(),
      firstName: fd.get("firstName")?.toString().trim(),
      lastName: fd.get("lastName")?.toString().trim(),
      email: fd.get("email")?.toString().trim(),
      phone: fd.get("phone")?.toString().trim(),
      source: fd.get("source"),
      status: fd.get("status"),
      priority: fd.get("priority"),
      assignedTo: fd.get("assignedTo"),
      interest: fd.get("interest")?.toString().trim(),
      budget: fd.get("budget"),
      notes: fd.get("notes")?.toString().trim(),
      createdAt: new Date().toISOString(),
      activity: [{ ts:new Date().toISOString(), text:`Lead created from ${sourceLabel(fd.get("source"))}` }]
    };
    const all = readLeads();
    all.push(lead);
    writeLeads(all);
    alert(`Lead ${lead.id} created`);
    location.href = "leads.html";
  });
}

/* ------- Dashboard helpers ------- */
function loadDashboard(){
  // Stats
  const leads = readLeads();
  const total = leads.length;
  const newCount = leads.filter(l=>l.status==="new").length;
  const qual = leads.filter(l=>l.status==="qualified").length;
  const conv = leads.filter(l=>l.status==="converted").length;
  const set = (id,val)=>{const el=document.getElementById(id); if(el) el.textContent = val;};
  set("sTotal", total); set("sNew", newCount); set("sQual", qual); set("sConv", conv);

  // Charts
  const byStatus = ["new","contacted","qualified","not-interested","converted"]
    .map(s => leads.filter(l=>l.status===s).length);
  const ctx1 = document.getElementById("statusChart")?.getContext("2d");
  if(ctx1){
    new Chart(ctx1,{type:"doughnut",data:{labels:["New","Contacted","Qualified","Not Interested","Converted"],datasets:[{data:byStatus}]}});
  }

  // Leads over time (last 14 days)
  const days = [...Array(14)].map((_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-(13-i)); d.setHours(0,0,0,0); return d;
  });
  const counts = days.map(d=>{
    const next = new Date(d); next.setDate(d.getDate()+1);
    return leads.filter(l=>new Date(l.createdAt)>=d && new Date(l.createdAt)<next).length;
  });
  const ctx2 = document.getElementById("leadsChart")?.getContext("2d");
  if(ctx2){
    new Chart(ctx2,{type:"line",
      data:{labels:days.map(d=>`${d.getDate()}/${d.getMonth()+1}`),datasets:[{label:"Leads/day",data:counts,tension:.3,fill:false}]},
      options:{plugins:{legend:{display:false}}}
    });
  }
}

/* -------- init per page -------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const page = document.body.dataset.page;
  if(page==="leads"){ renderLeadsTable(); }
  if(page==="details"){ loadDetails(); }
  if(page==="manage"){ handleForm(); }
  if(page==="dashboard"){ loadDashboard(); }
  // Hooks for filters/search
  document.getElementById("searchInput")?.addEventListener("input", renderLeadsTable);
  document.getElementById("statusFilter")?.addEventListener("change", renderLeadsTable);
  document.getElementById("sourceFilter")?.addEventListener("change", renderLeadsTable);
});
