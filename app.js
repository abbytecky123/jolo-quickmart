const KEY='jolo_quickmart_demo_applications_v1';
const $=s=>document.querySelector(s);
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
const save=items=>localStorage.setItem(KEY,JSON.stringify(items));
let apps=load();
$('#year').textContent=new Date().getFullYear();
function approvedCount(){return apps.filter(a=>a.status==='Approved').length}
function refresh(){
  apps=load();
  $('#totalApps').textContent=apps.length;
  $('#pendingApps').textContent=apps.filter(a=>a.status==='Pending').length;
  $('#approvedApps').textContent=approvedCount();
  $('#slotsLeft').textContent=Math.max(0,10-approvedCount());
  $('#slotsPublic').textContent=Math.max(0,10-approvedCount());
  render();
}
function render(){
 const q=($('#searchApps')?.value||'').toLowerCase(), status=$('#statusFilter')?.value||'All';
 const filtered=apps.filter(a=>(status==='All'||a.status===status)&&[a.store,a.owner,a.barangay,a.phone].join(' ').toLowerCase().includes(q));
 const root=$('#applicationList'); if(!root)return;
 if(!filtered.length){root.innerHTML='<div class="empty">No matching applications found.</div>';return}
 root.innerHTML=filtered.map(a=>`<article class="app-card"><div><h3>${esc(a.store)}</h3><span class="status ${a.status.replaceAll(' ','-')}">${esc(a.status)}</span><div class="app-meta">Owner: ${esc(a.owner)} · ${esc(a.category)}<br>Barangay: ${esc(a.barangay)} · Contact: ${esc(a.phone)}<br>Address: ${esc(a.address)}<br>Submitted: ${new Date(a.created).toLocaleString()}</div><div class="app-meta">Email: ${esc(a.email||'Not provided')} · Settlement: ${esc(a.settlement||'To be agreed')}</div><p class="app-meta">${esc(a.description||'No store description supplied')}</p></div><div class="app-actions"><button data-action="approve" data-id="${a.id}">Approve</button><button data-action="more" data-id="${a.id}">Request details</button><button data-action="reject" data-id="${a.id}">Reject</button></div></article>`).join('');
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#merchantForm').addEventListener('submit',e=>{
 e.preventDefault();const f=e.currentTarget;
 if(approvedCount()>=10){$('#formMessage').textContent='The first 10 founding merchant slots have been filled. Please contact Jolo Quickmart.';return}
 const d=new FormData(f);const a={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),store:d.get('store'),category:d.get('category'),owner:d.get('owner'),phone:d.get('phone'),email:d.get('email'),barangay:d.get('barangay'),address:d.get('address'),hours:d.get('hours'),settlement:d.get('settlement'),description:d.get('description'),status:'Pending',created:new Date().toISOString(),fileNames:[...f.elements.documents.files].map(x=>x.name),logoName:f.elements.logo.files[0]?.name||''};
 apps=load();apps.push(a);save(apps);f.reset();$('#formMessage').textContent='Application saved in this browser demo. Reference: '+a.id.slice(0,8).toUpperCase()+'.';refresh();
});
$('#adminOpen').onclick=()=>$('#adminModal').classList.remove('hidden');
$('#closeAdmin').onclick=()=>$('#adminModal').classList.add('hidden');
$('#enterAdmin').onclick=()=>{if($('#adminCode').value!=='JOLO-DEMO'){alert('Incorrect demo code.');return}$('#adminModal').classList.add('hidden');document.querySelector('main').classList.add('hidden');document.querySelector('footer').classList.add('hidden');$('#adminView').classList.remove('hidden');refresh();window.scrollTo(0,0)};
$('#exitAdmin').onclick=()=>{ $('#adminView').classList.add('hidden');document.querySelector('main').classList.remove('hidden');document.querySelector('footer').classList.remove('hidden');window.scrollTo(0,0)};
$('#applicationList').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const a=apps.find(x=>x.id===b.dataset.id);if(!a)return;const action=b.dataset.action;if(action==='approve'){if(approvedCount()>=10&&a.status!=='Approved'){alert('The 10 founding merchant slots are full.');return}a.status='Approved'}if(action==='more')a.status='More information';if(action==='reject')a.status='Rejected';save(apps);refresh()});
$('#searchApps').addEventListener('input',render);$('#statusFilter').addEventListener('change',render);
$('#exportCsv').onclick=()=>{const cols=['store','category','owner','phone','email','barangay','address','status','created'];const rows=[cols.join(','),...apps.map(a=>cols.map(k=>'"'+String(a[k]??'').replaceAll('"','""')+'"').join(','))];const blob=new Blob([rows.join('\n')],{type:'text/csv'});const url=URL.createObjectURL(blob);const x=document.createElement('a');x.href=url;x.download='jolo-quickmart-merchant-applications.csv';x.click();URL.revokeObjectURL(url)};
$('#menuToggle').onclick=()=>{const nav=$('.topbar nav');nav.style.display=nav.style.display==='flex'?'none':'flex';nav.style.position='absolute';nav.style.top='70px';nav.style.right='12px';nav.style.background='white';nav.style.padding='18px';nav.style.flexDirection='column';nav.style.boxShadow='0 10px 25px #102b4620'};
refresh();