
const KEY = "alu_layag_barangay_data";

let db = JSON.parse(localStorage.getItem(KEY) || "null") || {
 residents: [],
 requests: [],
 officials: [],
 puroks: ["Purok 1","Purok 2","Purok 3","Purok 4","Purok 5"],
 announcements: [],
 logo: "",
 settings: {
  barangay: "Barangay Alu Layag-Layag",
  captain: "Awal Jaman Tahil",
  municipality: "",
  province: ""
 }
};

let page = "dashboard";

const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(KEY,JSON.stringify(db));
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dateToday = () => new Date().toLocaleDateString("en-PH");

function toast(msg){
 $("toast").textContent=msg;
 $("toast").classList.add("show");
 setTimeout(()=>$("toast").classList.remove("show"),2500);
}

// LOGIN
$("loginForm").onsubmit=e=>{
 e.preventDefault();
 if($("username").value==="admin" && $("password").value==="admin123"){
  $("loginPage").classList.add("hidden");
  $("system").classList.remove("hidden");
  $("today").textContent=dateToday();
  render("dashboard");
 }else{
  $("loginError").textContent="Incorrect username or password.";
 }
};

$("logout").onclick=()=>{
 $("system").classList.add("hidden");
 $("loginPage").classList.remove("hidden");
 $("password").value="";
};

$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");

document.querySelector("nav").onclick=e=>{
 const b=e.target.closest("[data-page]");
 if(b)render(b.dataset.page);
};

$("closeModal").onclick=closeModal;

function modal(title,html){
 $("modalTitle").textContent=title;
 $("modalContent").innerHTML=html;
 $("modal").classList.remove("hidden");
}
function closeModal(){$("modal").classList.add("hidden");}

// LOGO
function updateLogo(){
 ["loginLogo","sideLogo"].forEach(k=>{
  const el=$(k);
  el.src=db.logo;
  el.classList.toggle("hidden",!db.logo);
 });
 $("loginPlaceholder").classList.toggle("hidden",!!db.logo);
 $("sidePlaceholder").classList.toggle("hidden",!!db.logo);
}
updateLogo();

// NAVIGATION
function render(p){
 page=p;
 document.querySelectorAll(".nav").forEach(b=>{
  b.classList.toggle("active",b.dataset.page===p);
 });
 $("sidebar").classList.remove("open");

 const info={
 dashboard:["Welcome Back, Admin!","Barangay Dashboard"],
 residents:["Resident Management","Manage all resident records"],
 requests:["Certificate Requests","Review resident applications"],
 certificates:["Certificate Management","Print barangay certificates"],
 purok:["Purok Management","Manage barangay puroks"],
 officials:["Barangay Officials","Manage barangay officers"],
 reports:["Reports and Records","Search all records"],
 announcements:["Announcements","Community information"],
 settings:["System Settings","Barangay information and logo"]
 };
 $("pageTitle").textContent=info[p][0];
 $("pageDescription").textContent=info[p][1];

 const pages={
 dashboard,residents,requests,certificates,purok,
 officials,reports,announcements,settings
 };
 $("pageContent").innerHTML=pages[p]();
}

function button(text,fn,cls="primary"){
 return `<button class="btn ${cls}" onclick="${fn}">${text}</button>`;
}
function header(title,desc,btn=""){
 return `<div class="card"><div class="card-head">
 <div><h2>${title}</h2><p>${desc}</p></div>${btn}</div>`;
}
function table(headers,rows){
 return `<div class="table-wrap"><table><thead><tr>
 ${headers.map(h=>`<th>${h}</th>`).join("")}
 </tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}" class="empty">No records found.</td></tr>`}</tbody></table></div>`;
}

// DASHBOARD
function dashboard(){
 return `
 <div class="stats">
 ${stat("♙","Total Residents",db.residents.length,"blue")}
 ${stat("▤","Certificate Requests",db.requests.length,"green")}
 ${stat("▧","Pending Requests",db.requests.filter(x=>x.status==="Pending").length,"orange")}
 ${stat("⌂","Total Purok",db.puroks.length,"purple")}
 </div>
 ${header("System Overview","Quick access to barangay services")}
 <div class="card-body"><div class="quick-grid">
 ${quick("♙","Manage Residents","residents")}
 ${quick("▤","Process Requests","requests")}
 ${quick("▧","Manage Certificates","certificates")}
 ${quick("⌂","Manage Purok","purok")}
 </div></div></div>
 <div class="card">
 <div class="card-head"><h2>Recent Certificate Requests</h2></div>
 ${table(["Resident","Certificate","Purpose","Status"],
 db.requests.slice(-5).reverse().map(r=>`
 <tr><td>${esc(r.name)}</td><td>${esc(r.type)}</td>
 <td>${esc(r.purpose)}</td><td><span class="pill ${r.status.toLowerCase()}">${r.status}</span></td></tr>`).join(""))}
 </div>
 <div class="card"><div class="card-head"><h2>About Our Barangay</h2></div>
 <div class="card-body">
 <p><b>Barangay Captain:</b> ${esc(db.settings.captain)}</p>
 <p><b>Barangay:</b> ${esc(db.settings.barangay)}</p>
 </div></div>`;
}
function stat(icon,label,value,color){
 return `<div class="stat"><div class="stat-icon ${color}">${icon}</div>
 <div><small>${label}</small><strong>${value}</strong></div></div>`;
}
function quick(icon,name,p){
 return `<button class="quick" onclick="render('${p}')">
 <span>${icon}</span><b>${name}</b></button>`;
}

// FORM HELPERS
function input(label,name,value="",type="text"){
 return `<div class="field"><label>${label}</label>
 <input name="${name}" type="${type}" value="${esc(value)}"></div>`;
}
function select(label,name,options,value=""){
 return `<div class="field"><label>${label}</label><select name="${name}">
 ${options.map(x=>`<option ${x===value?"selected":""}>${esc(x)}</option>`).join("")}
 </select></div>`;
}
function textarea(label,name,value=""){
 return `<div class="field full-field"><label>${label}</label>
 <textarea name="${name}">${esc(value)}</textarea></div>`;
}

// RESIDENTS
function residents(){
 const rows=db.residents.map(r=>`
 <tr><td>${esc(r.idno)}</td><td><b>${esc(r.name)}</b></td>
 <td>${esc(r.age)}</td><td>${esc(r.sex)}</td>
 <td>${esc(r.purok)}</td><td>${esc(r.mother)}</td><td>${esc(r.father)}</td>
 <td>
 <button class="action soft" onclick="editResident('${r.id}')">Edit</button>
 <button class="action danger" onclick="removeRecord('residents','${r.id}')">Delete</button>
 </td></tr>`).join("");

 return header("Resident List","Resident information and family records",
 button("+ Add Resident","residentForm()"))
 + `<div class="card-head"><input class="search" placeholder="Search resident..." oninput="searchRows(this)"></div>`
 + table(["ID No.","Full Name","Age","Sex","Purok","Mother","Father","Action"],rows)
 + "</div>";
}

function residentForm(old=null){
 const r=old||{};
 modal(old?"Edit Resident":"Register New Resident",`
 <form id="residentForm">
 <div class="field-grid">
 ${input("Resident ID","idno",r.idno||"")}
 ${input("Full Name","name",r.name||"","text")}
 ${input("Birthday","birth",r.birth||"","date")}
 ${select("Sex","sex",["Male","Female","Other"],r.sex||"Male")}
 ${input("Contact Number","contact",r.contact||"","tel")}
 ${select("Purok","purok",db.puroks,r.purok||db.puroks[0]||"")}
 ${input("Mother's Full Name","mother",r.mother||"")}
 ${input("Father's Full Name","father",r.father||"")}
 ${textarea("Complete Address","address",r.address||"")}
 </div>
 <div class="form-actions">
 <button type="button" class="btn soft" onclick="closeModal()">Cancel</button>
 <button class="btn primary">Save Resident</button>
 </div></form>`);

 $("residentForm").onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  data.age=data.birth?Math.floor((Date.now()-new Date(data.birth))/31557600000):"";
  if(old)Object.assign(old,data);
  else db.residents.push({id:id(),...data});
  save();closeModal();render("residents");toast("Resident saved successfully.");
 };
}
function editResident(i){
 const r=db.residents.find(x=>x.id===i);
 if(r)residentForm(r);
}

// CERTIFICATE REQUESTS
function requests(){
 const rows=db.requests.slice().reverse().map(r=>`
 <tr><td>${esc(r.date)}</td><td>${esc(r.name)}</td>
 <td>${esc(r.type)}</td><td>${esc(r.purpose)}</td>
 <td><span class="pill ${r.status.toLowerCase()}">${r.status}</span></td>
 <td>
 ${r.status==="Pending"?`
 <button class="action success" onclick="statusRequest('${r.id}','Approved')">Approve</button>
 <button class="action danger" onclick="statusRequest('${r.id}','Rejected')">Reject</button>`:""}
 <button class="action soft" onclick="viewRequest('${r.id}')">View</button>
 </td></tr>`).join("");

 return header("Certificate Requests","Review and process requests",
 button("+ New Request","requestForm()"))
 + table(["Date","Resident","Certificate","Purpose","Status","Action"],rows)
 + "</div>";
}

function requestForm(){
 modal("Certificate Request",`
 <form id="requestForm"><div class="field-grid">
 ${input("Resident Full Name","name")}
 ${input("Contact Number","contact","","tel")}
 ${select("Certificate Type","type",["Barangay Clearance","Certificate of Indigency","Certificate of Residency"])}
 ${input("Date Needed","needed","","date")}
 ${textarea("Purpose of Request","purpose")}
 ${textarea("Complete Address / Purok","address")}
 </div><div class="form-actions">
 <button type="button" class="btn soft" onclick="closeModal()">Cancel</button>
 <button class="btn primary">Submit Request</button>
 </div></form>`);

 $("requestForm").onsubmit=e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target));
  db.requests.push({id:id(),...d,date:dateToday(),status:"Pending"});
  save();closeModal();render("requests");toast("Request submitted.");
 };
}
function statusRequest(i,s){
 const r=db.requests.find(x=>x.id===i);
 if(r){r.status=s;save();render("requests");toast("Request "+s);}
}
function viewRequest(i){
 const r=db.requests.find(x=>x.id===i);
 if(!r)return;
 modal("Request Information",`
 <p><b>Resident:</b> ${esc(r.name)}</p>
 <p><b>Certificate:</b> ${esc(r.type)}</p>
 <p><b>Purpose:</b> ${esc(r.purpose)}</p>
 <p><b>Address:</b> ${esc(r.address)}</p>
 <p><b>Contact:</b> ${esc(r.contact)}</p>
 <p><b>Status:</b> ${esc(r.status)}</p>
 <button class="btn soft" onclick="closeModal()">Close</button>`);
}

// CERTIFICATES
function certificates(){
 return header("Barangay Certificates","Select a certificate to prepare and print")
 + `<div class="card-body"><div class="quick-grid">
 ${quick("▧","Barangay Clearance","certificates")}
 ${quick("▤","Certificate of Indigency","certificates")}
 ${quick("⌂","Certificate of Residency","certificates")}
 </div><div class="form-actions">
 <button class="btn primary" onclick="certificateForm()">Create Certificate</button>
 </div></div></div>`;
}

function certificateForm(){
 modal("Prepare Certificate",`
 <form id="certificateForm"><div class="field-grid">
 ${input("Resident Full Name","name")}
 ${input("Age","age","")}
 ${input("Civil Status","civil","")}
 ${select("Certificate Type","type",["Barangay Clearance","Certificate of Indigency","Certificate of Residency"])}
 ${textarea("Complete Address","address")}
 ${textarea("Purpose","purpose")}
 ${input("Date Issued","issued",new Date().toISOString().slice(0,10),"date")}
 </div><div class="form-actions">
 <button type="button" class="btn soft" onclick="closeModal()">Cancel</button>
 <button class="btn primary">Print Certificate</button>
 </div></form>`);

 $("certificateForm").onsubmit=e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target));
  closeModal();printCertificate(d);
 };
}

function printCertificate(d){
 const w=window.open("","_blank");
 if(!w){toast("Allow pop-ups to print.");return;}
 w.document.write(`
 <html><head><title>${esc(d.type)}</title>
 <style>
 body{font-family:Georgia,serif;padding:35px}
 .paper{max-width:750px;margin:auto;border:5px double #193b58;padding:35px;min-height:750px;text-align:center}
 .title{font-size:25px;margin:45px 0}
 .body{text-align:justify;line-height:2;font-size:17px}
 .sign{display:flex;justify-content:space-between;margin-top:100px}
 .sign div{border-top:1px solid #222;padding:10px;width:40%}
 </style></head><body>
 <div class="paper">
 ${db.logo?`<img src="${db.logo}" style="width:90px;height:90px;object-fit:contain">`:""}
 <p>REPUBLIC OF THE PHILIPPINES</p>
 <p>${esc(db.settings.municipality)} ${esc(db.settings.province)}</p>
 <h2>${esc(db.settings.barangay)}</h2>
 <p>OFFICE OF THE PUNONG BARANGAY</p>
 <h1 class="title">${esc(d.type).toUpperCase()}</h1>
 <p>TO WHOM IT MAY CONCERN:</p>
 <div class="body">
 This is to certify that <b>${esc(d.name)}</b>, 
 ${esc(d.age)} years old, of ${esc(d.address)}, is a resident of
 ${esc(db.settings.barangay)}.
 <p>This certificate is issued upon the request of the above-named person
 for the following purpose: <b>${esc(d.purpose)}</b>.</p>
 <p>Issued this ${esc(d.issued)}.</p>
 </div>
 <div class="sign">
 <div>Barangay Secretary</div>
 <div><b>${esc(db.settings.captain)}</b><br>Punong Barangay</div>
 </div>
 </div>
 <script>window.onload=()=>window.print();<\/script>
 </body></html>`);
 w.document.close();
}

// PUROK
function purok(){
 const rows=db.puroks.map((p,i)=>`
 <tr><td>${i+1}</td><td>${esc(p)}</td>
 <td>${db.residents.filter(r=>r.purok===p).length}</td>
 <td><button class="action danger" onclick="removePurok(${i})">Delete</button></td></tr>`).join("");
 return header("Purok Directory","Manage your barangay puroks",
 button("+ Add Purok","addPurok()"))
 + table(["No.","Purok Name","Residents","Action"],rows)+"</div>";
}
function addPurok(){
 modal("Add New Purok",`<form id="purokForm">
 <div class="field"><label>Purok Name</label><input name="name" required></div>
 <div class="form-actions"><button class="btn primary">Save Purok</button></div>
 </form>`);
 $("purokForm").onsubmit=e=>{
  e.preventDefault();
  const name=new FormData(e.target).get("name").trim();
  if(db.puroks.includes(name)){toast("Purok already exists.");return;}
  db.puroks.push(name);save();closeModal();render("purok");
 };
}
function removePurok(i){
 if(confirm("Delete this purok?")){
  db.puroks.splice(i,1);save();render("purok");
 }
}

// OFFICIALS
function officials(){
 return header("Barangay Officials","Add names, positions and profile pictures",
 button("+ Add Official","officialForm()"))
 + `<div class="official-grid">${db.officials.map(o=>`
 <div class="official">
 <img src="${o.photo||''}" alt="Official photo">
 <div><b>${esc(o.name)}</b><small>${esc(o.position)}</small>
 <button class="action danger" onclick="removeRecord('officials','${o.id}')">Delete</button>
 </div></div>`).join("")||`<p class="empty">No officials registered.</p>`}
 </div></div>`;
}
function officialForm(){
 modal("Add Barangay Official",`
 <form id="officialForm">
 <div class="field-grid">
 ${input("Official Full Name","name")}
 ${input("Position / Designation","position")}
 ${input("Contact Number","contact")}
 <div class="field"><label>Official Picture</label>
 <input type="file" id="officialPhoto" accept="image/*">
 </div></div>
 <div class="form-actions"><button class="btn primary">Save Official</button></div>
 </form>`);
 let photo="";
 $("officialPhoto").onchange=e=>readImage(e.target.files[0],v=>photo=v);
 $("officialForm").onsubmit=e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target));
  db.officials.push({id:id(),...d,photo});
  save();closeModal();render("officials");toast("Official added.");
 };
}
function readImage(file,cb){
 if(!file)return;
 if(file.size>1500000){toast("Image must be below 1.5 MB.");return;}
 const reader=new FileReader();
 reader.onload=()=>cb(reader.result);
 reader.readAsDataURL(file);
}

// REPORTS
function reports(){
 const all=[
 ...db.residents.map(r=>`<tr><td>Resident</td><td>${esc(r.name)}</td>
 <td>${esc(r.purok)}</td><td>${esc(r.mother)} / ${esc(r.father)}</td></tr>`),
 ...db.requests.map(r=>`<tr><td>Request</td><td>${esc(r.name)}</td>
 <td>${esc(r.type)}</td><td>${esc(r.purpose)} - ${esc(r.status)}</td></tr>`)
 ].join("");
 return header("Searchable Reports","Search residents and certificate requests",
 button("Export CSV","exportCSV()"))
 + `<div class="card-head"><input class="search" placeholder="Search records..." oninput="searchRows(this)"></div>`
 + table(["Record Type","Name","Purok / Certificate","Details"],all)
 + "</div>";
}
function searchRows(el){
 const table=el.closest(".card")?.querySelector("table")||
 $("pageContent").querySelector("table");
 if(!table)return;
 const q=el.value.toLowerCase();
 table.querySelectorAll("tbody tr").forEach(row=>{
  row.style.display=row.innerText.toLowerCase().includes(q)?"":"none";
 });
}
function exportCSV(){
 const rows=[
 ["Type","Name","Details"],
 ...db.residents.map(r=>["Resident",r.name,`Purok:${r.purok}; Mother:${r.mother}; Father:${r.father}`]),
 ...db.requests.map(r=>["Request",r.name,`${r.type}; ${r.purpose}; ${r.status}`])
 ];
 const csv=rows.map(r=>r.map(x=>'"'+String(x||"").replace(/"/g,'""')+'"').join(",")).join("\n");
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download="barangay-report.csv";a.click();
}

// ANNOUNCEMENTS
function announcements(){
 return header("Community Announcements","Post barangay notices",
 button("+ Add Announcement","announcementForm()"))
 + `<div class="card-body">${db.announcements.map(a=>`
 <div class="announcement"><b>${esc(a.title)}</b>
 <p>${esc(a.body)}</p><small>${esc(a.date)}</small></div>`
 ).join("")||`<p class="empty">No announcements yet.</p>`}
 </div></div>`;
}
function announcementForm(){
 modal("New Announcement",`
 <form id="announcementForm">
 ${input("Title","title")}
 ${textarea("Announcement Details","body")}
 <div class="form-actions"><button class="btn primary">Publish</button></div>
 </form>`);
 $("announcementForm").onsubmit=e=>{
  e.preventDefault();
  db.announcements.push({
   id:id(),...Object.fromEntries(new FormData(e.target)),date:dateToday()
  });
  save();closeModal();render("announcements");toast("Announcement posted.");
 };
}

// SETTINGS
function settings(){
 return `<div class="settings-grid">
 ${header("Barangay Official Information","Update official details")}
 <div class="card-body"><form id="settingsForm">
 <div class="field-grid">
 ${input("Barangay Name","barangay",db.settings.barangay)}
 ${input("Barangay Captain","captain",db.settings.captain)}
 ${input("Municipality","municipality",db.settings.municipality)}
 ${input("Province","province",db.settings.province)}
 </div><div class="form-actions"><button class="btn primary">Save Information</button></div>
 </form></div></div>
 ${header("Barangay Logo","Upload your official barangay logo")}
 <div class="card-body upload">
 ${db.logo?`<img src="${db.logo}">`:"<div class='logo-placeholder'>AL</div>"}
 <p>Choose your barangay logo image.</p>
 <input type="file" id="logoUpload" accept="image/*">
 </div></div>
 ${header("Backup Records","Download a backup of your records")}
 <div class="card-body">
 <button class="btn primary" onclick="backup()">Download Backup</button>
 <p>Keep a backup to protect your records.</p>
 </div></div>`;
}
document.addEventListener("submit",e=>{
 if(e.target.id==="settingsForm"){
  e.preventDefault();
  db.settings=Object.fromEntries(new FormData(e.target));
  save();render("settings");toast("Settings saved.");
 }
});
document.addEventListener("change",e=>{
 if(e.target.id==="logoUpload"){
  readImage(e.target.files[0],v=>{
   db.logo=v;save();updateLogo();render("settings");toast("Logo uploaded.");
  });
 }
});

// DELETE AND BACKUP
function removeRecord(type,i){
 if(confirm("Are you sure you want to delete this record?")){
  db[type]=db[type].filter(x=>x.id!==i);
  save();render(page);toast("Record deleted.");
 }
}
function backup(){
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:"application/json"}));
 a.download="barangay-backup.json";a.click();
}

// START
