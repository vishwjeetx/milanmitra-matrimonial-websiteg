const seedProfiles = [
 {id:1,name:"Aarohi Sharma",gender:"Woman",age:27,city:"Bhopal",profession:"Architect",education:"M.Arch",about:"Loves thoughtful design, weekend getaways and long conversations over chai.",verified:true,joined:"Recently joined",photo:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&q=85"},
 {id:2,name:"Meera Kapoor",gender:"Woman",age:25,city:"Indore",profession:"Doctor",education:"MBBS",about:"A warm-hearted soul who enjoys music, travel and trying new recipes.",verified:true,joined:"Recently joined",photo:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&q=85"},
 {id:3,name:"Ananya Verma",gender:"Woman",age:29,city:"Jaipur",profession:"Product Designer",education:"B.Des",about:"Creative thinker, book lover and amateur photographer. Family means everything.",verified:false,joined:"Member",photo:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700&q=85"},
 {id:4,name:"Riya Malhotra",gender:"Woman",age:26,city:"Delhi",profession:"CA",education:"Chartered Accountant",about:"Balancing ambition with simple joys: coffee, close friends and exploring places.",verified:true,joined:"Member",photo:"https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700&q=85"},
 {id:5,name:"Kabir Mehta",gender:"Man",age:29,city:"Bhopal",profession:"Software Engineer",education:"B.Tech",about:"Curious by nature. I enjoy building things, fitness and discovering good food.",verified:true,joined:"Recently joined",photo:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700&q=85"},
 {id:6,name:"Arjun Singh",gender:"Man",age:31,city:"Pune",profession:"Entrepreneur",education:"MBA",about:"Building a business and making time for family, travel and meaningful connections.",verified:true,joined:"Member",photo:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700&q=85"},
 {id:7,name:"Vivaan Joshi",gender:"Man",age:28,city:"Indore",profession:"Civil Engineer",education:"B.E.",about:"Easygoing, grounded and always up for a road trip or a cricket match.",verified:false,joined:"Recently joined",photo:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&q=85"},
 {id:8,name:"Aditya Rao",gender:"Man",age:30,city:"Hyderabad",profession:"Finance Analyst",education:"M.Com",about:"I value kindness, honesty and a home filled with laughter.",verified:true,joined:"Member",photo:"https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=700&q=85"}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const get = (key, fallback) => { try { return JSON.parse(localStorage.getItem("mm_"+key)) ?? fallback; } catch { return fallback; } };
const set = (key, value) => localStorage.setItem("mm_"+key, JSON.stringify(value));
let profiles = get("profiles", seedProfiles);
let interests = get("interests", []);
let chats = get("chats", {});
let activeChat = null;
let activeFilter = "All";
let currentUser = get("user", null);

function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600);}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderProfiles(list=profiles){
 const grid=$("#profileGrid");grid.innerHTML="";
 const targetGender=$("#quickGender").value;
 let filtered=list.filter(p=>targetGender==="Any" || p.gender!==targetGender);
 if(activeFilter==="Recently joined") filtered=filtered.filter(p=>p.joined==="Recently joined");
 if(activeFilter==="Verified") filtered=filtered.filter(p=>p.verified);
 if(activeFilter==="Nearby") filtered=filtered.filter(p=>p.city.toLowerCase()===(currentUser?.city||"bhopal").toLowerCase());
 if(!filtered.length){$("#emptyState").classList.remove("hidden");return;} $("#emptyState").classList.add("hidden");
 filtered.forEach(p=>{
  const sent=interests.some(i=>i.profileId===p.id);
  const card=document.createElement("article");card.className="profile-card";
  card.innerHTML=`<div class="profile-photo"><img src="${esc(p.photo||"")}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none';this.parentElement.insertAdjacentHTML('beforeend','<span class=profile-placeholder>${esc(p.name[0])}</span>')}" />${p.verified?'<span class="verified">✓ Verified</span>':""}<button class="save-heart" title="Save profile" data-save="${p.id}">♡</button></div><div class="profile-info"><h3 class="profile-name">${esc(p.name)}${p.verified?'<span style="font:10px sans-serif;color:#3d9478">✓</span>':""}</h3><div class="profile-meta">${p.age} years · ${esc(p.city)}<br>${esc(p.profession)} · ${esc(p.education||"")}</div><p class="profile-about">${esc(p.about||"Looking forward to meeting someone special.")}</p><div class="profile-card-actions"><button class="outline-button" data-view="${p.id}">View profile</button><button class="tiny-button" data-interest="${p.id}">${sent?"Interest sent":"♡ Interested"}</button></div></div>`;
  grid.appendChild(card);
 });
}
function renderRequests(){
 $("#interestCount").textContent=interests.length;
 const list=$("#requestList");if(!interests.length){list.innerHTML='<div class="empty-inline">No interest requests yet. Send an interest to someone you like.</div>';return;}
 list.innerHTML=interests.map(i=>{const p=profiles.find(x=>x.id===i.profileId);if(!p)return "";return `<div class="request-item"><div class="request-person"><div class="request-avatar">${esc(p.name[0])}</div><div><strong>${esc(p.name)}</strong><small>${p.age} · ${esc(p.city)} · Sent ${new Date(i.date).toLocaleDateString()}</small></div></div><span class="request-status">Interest sent</span></div>`}).join("");
}
function renderChats(){
 const ids=Object.keys(chats);$("#chatCount").textContent=ids.length;const box=$("#chatContacts");
 if(!ids.length){box.innerHTML='<p class="empty-inline">Your conversations will appear here.</p>';$("#chatActive").classList.add("hidden");$("#chatEmpty").classList.remove("hidden");return;}
 box.innerHTML=ids.map(id=>{const p=profiles.find(x=>x.id===Number(id));if(!p)return "";const last=chats[id].messages.at(-1)?.text||"Say hello";return `<div class="chat-contact ${activeChat===id?"selected":""}" data-chat="${id}"><div class="request-avatar">${esc(p.name[0])}</div><div><strong>${esc(p.name)}</strong><small>${esc(last.slice(0,25))}</small></div></div>`}).join("");
 if(activeChat) renderChatWindow();
}
function renderChatWindow(){
 const p=profiles.find(x=>x.id===Number(activeChat));if(!p)return;
 $("#chatEmpty").classList.add("hidden");$("#chatActive").classList.remove("hidden");
 $("#chatHead").textContent=p.name+" · "+p.city;
 $("#chatBody").innerHTML=(chats[activeChat]?.messages||[]).map(m=>`<div class="bubble ${m.from==="me"?"mine":"theirs"}">${esc(m.text)}</div>`).join("");
 $("#chatBody").scrollTop=$("#chatBody").scrollHeight;
}
function renderAdmin(){
 $("#statProfiles").textContent=profiles.length;$("#statRequests").textContent=interests.length;$("#statChats").textContent=Object.keys(chats).length;$("#statVerified").textContent=profiles.filter(p=>p.verified).length;
 $("#adminTable").innerHTML=profiles.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.city)}</td><td>${esc(p.profession)}</td><td><span class="status-pill">${p.verified?"Verified":"Standard"}</span></td><td><button class="admin-action" data-verify="${p.id}">${p.verified?"Unverify":"Verify"}</button></td></tr>`).join("");
}
function refresh(){set("profiles",profiles);set("interests",interests);set("chats",chats);renderProfiles();renderRequests();renderChats();renderAdmin();}
function openModal(){ $("#modalBackdrop").classList.remove("hidden"); }
function closeModal(){ $("#modalBackdrop").classList.add("hidden"); }
function sendInterest(id){if(interests.some(i=>i.profileId===id)){toast("You've already sent interest to this profile.");return;}interests.push({profileId:id,date:new Date().toISOString()});refresh();toast("Interest sent. Here's to a lovely connection!");}
function openChat(id){const p=profiles.find(x=>x.id===id);if(!p)return;const key=String(id);chats[key]??={messages:[{from:"theirs",text:`Hi! Thanks for connecting. It's lovely to meet you.`,date:new Date().toISOString()}]};activeChat=key;refresh();$("#messages").scrollIntoView({behavior:"smooth",block:"center"});}
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a"))$("#mainNav").classList.remove("open")});
["openSignup","heroJoin","profileShortcut"].forEach(id=>$("#"+id).addEventListener("click",openModal));
$("#openLogin").addEventListener("click",()=>currentUser?toast("You're signed in as "+currentUser.name):openModal());
$("#closeModal").addEventListener("click",closeModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#profileForm").addEventListener("submit",e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget).entries());data.age=Number(data.age);data.id=currentUser?.id||Date.now();data.verified=false;data.joined="Recently joined";data.photo="";currentUser=data;profiles=profiles.filter(p=>p.id!==data.id);profiles.unshift(data);set("user",currentUser);refresh();closeModal();e.currentTarget.reset();toast("Your profile has been created!");
});
$("#quickSearch").addEventListener("submit",e=>{e.preventDefault();const [min,max]=$("#quickAge").value.split("-").map(Number);const city=$("#quickLocation").value.trim().toLowerCase();activeFilter="All";$$(".chip").forEach(c=>c.classList.toggle("active",c.dataset.filter==="All"));const list=profiles.filter(p=>(p.age>=min&&p.age<=max)&&(!city||p.city.toLowerCase().includes(city)));renderProfiles(list);$("#discover").scrollIntoView({behavior:"smooth"});});
$$(".chip").forEach(c=>c.addEventListener("click",()=>{activeFilter=c.dataset.filter;$$(".chip").forEach(x=>x.classList.toggle("active",x===c));renderProfiles();}));
$("#advancedToggle").addEventListener("click",()=>$("#advancedFilters").classList.toggle("hidden"));
$("#applyFilters").addEventListener("click",()=>{const min=Number($("#minAge").value)||18,max=Number($("#maxAge").value)||80,city=$("#filterCity").value.toLowerCase(),job=$("#filterProfession").value.toLowerCase();renderProfiles(profiles.filter(p=>p.age>=min&&p.age<=max&&(!city||p.city.toLowerCase().includes(city))&&(!job||p.profession.toLowerCase().includes(job))));});
$("#profileGrid").addEventListener("click",e=>{
 const interest=e.target.closest("[data-interest]");if(interest)sendInterest(Number(interest.dataset.interest));
 const view=e.target.closest("[data-view]");if(view){const p=profiles.find(x=>x.id===Number(view.dataset.view));toast(`${p.name} · ${p.age} · ${p.city} · ${p.profession}`);}
 const save=e.target.closest("[data-save]");if(save){save.textContent=save.textContent==="♡"?"♥":"♡";toast(save.textContent==="♥"?"Profile saved":"Removed from saved profiles");}
});
$("#requestList").addEventListener("click",e=>{const item=e.target.closest(".request-item");if(item){const name=item.querySelector("strong").textContent;const p=profiles.find(x=>x.name===name);if(p)openChat(p.id)}});
$("#chatContacts").addEventListener("click",e=>{const c=e.target.closest("[data-chat]");if(c){activeChat=c.dataset.chat;renderChats();}});
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const text=$("#chatInput").value.trim();if(!text||!activeChat)return;chats[activeChat].messages.push({from:"me",text,date:new Date().toISOString()});$("#chatInput").value="";refresh();});
$("#adminTable").addEventListener("click",e=>{const b=e.target.closest("[data-verify]");if(!b)return;const p=profiles.find(x=>x.id===Number(b.dataset.verify));p.verified=!p.verified;refresh();toast(`${p.name} verification updated.`);});
if(currentUser){$("#profileShortcut").textContent=currentUser.name[0].toUpperCase();}
refresh();
