const $ = s => document.querySelector(s);
const money = n => 'Rp' + Math.max(0, Math.round(n)).toLocaleString('id-ID');
let selectedPackage = 0, selectedStars = 0, profileTimer;

const packages = [[80,17000],[160,34000],[240,51000],[320,68000],[500,75000],[1000,150000],[1500,225000],[2000,300000],[2500,375000],[3000,450000],[3500,525000],[4000,600000],[4500,675000],[5000,750000]];
function renderPackages(){
  $('#packages').innerHTML = packages.map(([qty,price],i)=>`<button class="package ${i===selectedPackage?'selected':''}" data-index="${i}"><b>${qty.toLocaleString('id-ID')} R$</b><small>${money(price)}</small></button>`).join('');
  $('#packages').querySelectorAll('.package').forEach(b=>b.addEventListener('click',()=>{selectedPackage=Number(b.dataset.index);renderPackages();$('#loginTotal').textContent=money(packages[selectedPackage][1]);}));
}
renderPackages();
$('#loginTotal').textContent=money(packages[0][1]);

document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));
  $('#usernamePanel').classList.toggle('hidden',btn.dataset.tab!=='username');
  $('#loginPanel').classList.toggle('hidden',btn.dataset.tab!=='login');
}));
$('#robuxAmount').addEventListener('input',()=>$('#usernameTotal').textContent=money((Number($('#robuxAmount').value)||0)*148));
$('#robloxUsername').addEventListener('input',()=>{
  clearTimeout(profileTimer);$('#profile').classList.add('hidden');
  const name=$('#robloxUsername').value.trim();
  if(name.length>=3) profileTimer=setTimeout(()=>lookupProfile(name),550);
});
async function lookupProfile(name){
  const box=$('#profile');box.classList.remove('hidden');box.innerHTML='<small>Memuat profil Roblox…</small>';
  try{
    const r=await fetch('/.netlify/functions/profile?username='+encodeURIComponent(name));const d=await r.json();
    if($('#robloxUsername').value.trim()!==name)return;
    if(!d.found){box.innerHTML='<small>Username tidak ditemukan. Periksa kembali ejaannya.</small>';return;}
    const p=d.profile;
    box.innerHTML=`<img src="${p.avatar}" alt="Avatar Roblox"><div><strong>${escapeHtml(p.displayName)}</strong><small>@${escapeHtml(p.name)} · ID ${p.id}</small><small><a href="${p.profileUrl}" target="_blank" rel="noopener">Lihat profil Roblox ↗</a></small></div>`;
  }catch{box.innerHTML='<small>Profil tidak dapat dimuat. Coba lagi.</small>';}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function orderLink(text){return 'https://wa.me/6285715398360?text='+encodeURIComponent(text);}
$('#usernameOrder').addEventListener('click',()=>{
  const username=$('#robloxUsername').value.trim(),qty=Number($('#robuxAmount').value);
  if(!/^[A-Za-z0-9_]{3,20}$/.test(username))return alert('Masukkan username Roblox yang valid.');
  if(!Number.isInteger(qty)||qty<1)return alert('Masukkan jumlah Robux minimal 1.');
  const price=qty*148;
  location.href=orderLink(`Halo admin 77 SHOP, saya ingin order Robux via Username.\nUsername: ${username}\nJumlah: ${qty} Robux\nTotal: ${money(price)}`);
});
$('#loginOrder').addEventListener('click',()=>{
  const [qty,price]=packages[selectedPackage];
  location.href=orderLink(`Halo admin 77 SHOP, saya ingin order Robux via Login.\nPaket: ${qty} Robux\nTotal: ${money(price)}\nMohon pandu proses aman selanjutnya. Saya tidak mengirim password atau kode backup melalui website.`);
});

function showModal(html){$('#modalContent').innerHTML=html;$('#modal').classList.remove('hidden');}
function closeModal(){$('#modal').classList.add('hidden');}
$('#closeModal').addEventListener('click',closeModal);
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))closeModal();});
document.querySelectorAll('.pay-card').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.pay==='qris'){
    showModal(`<h3>Pembayaran QRIS</h3><p class="modal-info">Scan QRIS 77 SHOP menggunakan aplikasi pembayaran pilihan kamu.</p><img class="qris-img" src="/assets/qris-77-shop.png" alt="QRIS 77 SHOP"><p class="modal-info">Pastikan nama merchant dan nominal pembayaran sudah sesuai sebelum membayar.</p>`);
  }else{
    const isGo=b.dataset.pay==='gopay',number=isGo?'085715398360':'901235903261',label=isGo?'GoPay':'SeaBank';
    showModal(`<h3>Pembayaran ${label}</h3><p class="modal-info">Nomor tujuan:</p><h2>${number}</h2><p class="modal-info">Atas nama <b>MUHAMAD DEDE SAPUTRA</b></p><button class="btn primary copy-btn" id="copyPay">SALIN NOMOR</button>`);
    $('#copyPay').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(number);$('#copyPay').textContent='TERSALIN';}catch{alert('Nomor: '+number);}});
  }
}));
document.querySelectorAll('.stars button').forEach(b=>b.addEventListener('click',()=>{
  selectedStars=Number(b.dataset.star);
  document.querySelectorAll('.stars button').forEach(x=>x.classList.toggle('active',Number(x.dataset.star)<=selectedStars));
}));
$('#sendRating').addEventListener('click',async()=>{
  if(!selectedStars)return $('#ratingStatus').textContent='Pilih rating bintang terlebih dahulu.';
  $('#sendRating').disabled=true;$('#ratingStatus').textContent='Mengirim rating…';
  try{
    const r=await fetch('/.netlify/functions/rating',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stars:selectedStars,name:$('#ratingName').value,comment:$('#ratingComment').value})});
    const d=await r.json();if(!r.ok)throw new Error(d.error||'Gagal mengirim rating.');
    $('#ratingStatus').textContent='Terima kasih! Rating berhasil dikirim.';
    $('#ratingComment').value='';
  }catch(e){$('#ratingStatus').textContent=e.message;}
  finally{$('#sendRating').disabled=false;}
});
async function refreshStock(){
  try{const r=await fetch('/.netlify/functions/stock');const s=await r.json();
    $('#stockUser').textContent=Number(s.username).toLocaleString('id-ID');
    $('#stockLogin').textContent=Number(s.login).toLocaleString('id-ID');
if (document.activeElement !== $('#adminUserStock')) {
  $('#adminUserStock').value = s.username;
}
if (document.activeElement !== $('#adminLoginStock')) {
  $('#adminLoginStock').value = s.login;
}
catch{}
}
refreshStock();setInterval(refreshStock,5000);
$('#saveStock').addEventListener('click',async()=>{
  $('#adminStatus').textContent='Menyimpan…';
  try{
    const r=await fetch('/.netlify/functions/stock',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+$('#adminToken').value},
      body:JSON.stringify({username:Number($('#adminUserStock').value),login:Number($('#adminLoginStock').value)})});
    const d=await r.json();if(!r.ok)throw new Error(d.error||'Gagal menyimpan.');
    $('#adminStatus').textContent='Stok berhasil diperbarui.';refreshStock();
  }catch(e){$('#adminStatus').textContent=e.message;}
});
