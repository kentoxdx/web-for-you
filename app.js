import { db } from "./firebase-config.js";
import {
  collection, addDoc, onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/* ---------- state ---------- */
// posts ตอนนี้ดึงมาจาก Firestore แบบเรียลไทม์ (onSnapshot ด้านล่าง)
// ทุกคนที่เข้าเว็บจะเห็นชุดข้อมูลเดียวกัน อัปเดตอัตโนมัติเมื่อมีคนโพสต์ใหม่
let posts = [];

let currentZone = "city";
let pickedFormZone = "city";
let pickedImageDataUrl = null;
let isSubmitting = false;

const zoneLabel = { city: "ในเมือง", samphrao: "สามพร้าว" };

const thumbGradients = [
  'linear-gradient(135deg, var(--marigold), var(--clay))',
  'linear-gradient(135deg, var(--river), var(--indigo))',
  'linear-gradient(135deg, var(--clay), var(--indigo))',
  'linear-gradient(135deg, var(--indigo-light), var(--river))'
];

const postsCollection = collection(db, "posts");

/* ---------- realtime listener ---------- */
// ฟังการเปลี่ยนแปลงของ collection "posts" ตลอดเวลา
// ทันทีที่มีคนโพสต์/แก้ไข ทุกคนที่เปิดหน้านี้อยู่จะเห็นข้อมูลอัปเดตทันทีโดยไม่ต้องรีเฟรช
function startListening(){
  const q = query(postsCollection, orderBy("createdAt", "desc"));
  onSnapshot(q, (snapshot) => {
    posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderZone(currentZone);
  }, (error) => {
    console.error("Firestore listen error:", error);
    document.getElementById('zoneCaption').innerHTML =
      '<span style="color:#C9603C;">เชื่อมต่อฐานข้อมูลไม่สำเร็จ ตรวจสอบ firebase-config.js และ Firestore rules</span>';
  });
}

/* ---------- rendering ---------- */
function renderZone(zone){
  document.getElementById('zoneCaption').innerHTML =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>' +
    'กำลังแสดงสินค้าโซน: ' + zoneLabel[zone];

  const zonePosts = posts.filter(p => p.zone === zone);
  document.getElementById('postCount').textContent = zonePosts.length + ' รายการ';

  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  grid.innerHTML = '';

  if (zonePosts.length === 0){
    empty.style.display = 'block';
    grid.style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  grid.style.display = 'grid';

  zonePosts.forEach((p, i) => {
    const card = document.createElement('button');
    card.className = 'p-card';
    card.type = 'button';

    const thumbStyle = p.image
      ? `background-image:url(${p.image})`
      : `background:${thumbGradients[i % thumbGradients.length]}`;
    const thumbIcon = p.image ? '' :
      '<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg>';

    card.innerHTML = `
      <div class="p-thumb" style="${thumbStyle}">${thumbIcon}</div>
      <div class="p-body">
        <div class="shop">${escapeHtml(p.shop)}</div>
        <h3>${escapeHtml(p.name)}</h3>
        <span class="price">฿${escapeHtml(p.price)}</span>
      </div>`;
    card.onclick = () => openDetail(p, thumbGradients[i % thumbGradients.length]);
    grid.appendChild(card);
  });
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

/* ---------- zone toggle (browse) ---------- */
function setZone(zone){
  currentZone = zone;
  document.getElementById('zoneToggle').dataset.zone = zone;
  document.getElementById('btnCity').classList.toggle('active', zone === 'city');
  document.getElementById('btnSamphrao').classList.toggle('active', zone === 'samphrao');
  renderZone(zone);
}

/* ---------- product detail sheet ---------- */
function openDetail(p, gradient){
  const imgEl = document.getElementById('sheetImage');
  if (p.image){
    imgEl.style.backgroundImage = `url(${p.image})`;
    imgEl.innerHTML = '';
  } else {
    imgEl.style.backgroundImage = 'none';
    imgEl.style.background = gradient;
    imgEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg>';
  }

  document.getElementById('sheetName').textContent = p.name;
  document.getElementById('sheetShop').textContent = p.shop + ' • โซน' + zoneLabel[p.zone];
  document.getElementById('sheetPrice').textContent = 'ราคาเริ่มต้นที่ : ' + p.price + '฿';
  document.getElementById('sheetDesc').textContent = p.desc || 'ไม่มีคำอธิบายเพิ่มเติม';

  const contactList = document.getElementById('sheetContacts');
  contactList.innerHTML = '';
  const rows = [
    { key:'line', label:'LINE', value:p.line, cls:'line',
      icon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 5.94 2 10.7c0 4.06 3.28 7.47 7.72 8.42.55.12.85-.24.85-.53l-.02-1.87c-2.16.47-2.62-1.02-2.62-1.02-.35-.9-.87-1.14-.87-1.14-.71-.49.05-.48.05-.48.79.05 1.2.81 1.2.81.7 1.2 1.84.85 2.29.65.07-.5.27-.85.5-1.05-1.72-.2-3.53-.86-3.53-3.83 0-.85.3-1.54.79-2.08-.08-.2-.34-1 .08-2.08 0 0 .65-.21 2.12.79.62-.17 1.28-.26 1.94-.26.66 0 1.32.09 1.94.26 1.47-1 2.12-.79 2.12-.79.42 1.08.16 1.88.08 2.08.5.54.79 1.23.79 2.08 0 2.98-1.81 3.63-3.54 3.82.28.24.52.71.52 1.44l-.02 2.13c0 .29.3.65.86.53C18.72 18.17 22 14.76 22 10.7 22 5.94 17.52 2 12 2z"/></svg>' },
    { key:'fb', label:'Facebook', value:p.fb, cls:'fb',
      icon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 22v-8h2.6l.4-3H13V9c0-.87.24-1.46 1.5-1.46H16V4.9c-.26-.03-1.15-.1-2.19-.1-2.17 0-3.65 1.32-3.65 3.75V11H8v3h2.16v8H13z"/></svg>' },
    { key:'ig', label:'Instagram', value:p.ig, cls:'ig',
      icon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c2.7 0 3.05.01 4.12.06 1.06.05 1.79.22 2.43.47a4.9 4.9 0 0 1 1.77 1.15 4.9 4.9 0 0 1 1.15 1.77c.25.64.42 1.37.47 2.43.05 1.07.06 1.42.06 4.12s-.01 3.05-.06 4.12c-.05 1.06-.22 1.79-.47 2.43a4.9 4.9 0 0 1-1.15 1.77 4.9 4.9 0 0 1-1.77 1.15c-.64.25-1.37.42-2.43.47-1.07.05-1.42.06-4.12.06s-3.05-.01-4.12-.06c-1.06-.05-1.79-.22-2.43-.47a4.9 4.9 0 0 1-1.77-1.15 4.9 4.9 0 0 1-1.15-1.77c-.25-.64-.42-1.37-.47-2.43C2.01 15.05 2 14.7 2 12s.01-3.05.06-4.12c.05-1.06.22-1.79.47-2.43a4.9 4.9 0 0 1 1.15-1.77A4.9 4.9 0 0 1 5.45.53c.64-.25 1.37-.42 2.43-.47C8.95.01 9.3 0 12 0zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.2-8.4a1.17 1.17 0 1 1 0-2.34 1.17 1.17 0 0 1 0 2.34z"/></svg>' }
  ];
  rows.forEach(r => {
    if (!r.value) return;
    const row = document.createElement('div');
    row.className = 'contact-row ' + r.cls;
    row.innerHTML = `<div class="icon">${r.icon}</div><div><div class="label">${r.label}</div><div class="value">${escapeHtml(r.value)}</div></div>`;
    contactList.appendChild(row);
  });
  if (!contactList.innerHTML){
    contactList.innerHTML = '<div class="contact-row"><div><div class="value">ยังไม่ได้ระบุช่องทางติดต่อ</div></div></div>';
  }

  document.getElementById('detailOverlay').classList.add('open');
}
function closeDetail(){
  document.getElementById('detailOverlay').classList.remove('open');
}

/* ---------- image upload + compress ---------- */
// ย่อขนาดรูปก่อนแปลงเป็น base64 เพื่อไม่ให้เอกสาร Firestore ใหญ่เกินไป (จำกัดที่ 1MB/เอกสาร)
function handleImageSelect(input){
  const file = input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 800;
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      pickedImageDataUrl = canvas.toDataURL('image/jpeg', 0.7);
      renderImagePreview();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function removeImage(e){
  e.preventDefault();
  e.stopPropagation();
  pickedImageDataUrl = null;
  renderImagePreview();
}
function renderImagePreview(){
  const box = document.getElementById('imageUploadBox');
  if (pickedImageDataUrl){
    box.classList.add('has-image');
    box.innerHTML = `
      <div class="preview-wrap">
        <img src="${pickedImageDataUrl}" alt="ตัวอย่างรูปสินค้า">
        <button type="button" class="remove-image" id="removeImageBtn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <input type="file" id="inputImage" accept="image/*">`;
  } else {
    box.classList.remove('has-image');
    box.innerHTML = `
      <input type="file" id="inputImage" accept="image/*">
      <div class="upload-hint">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
        แตะเพื่อเลือกรูปสินค้า (ไม่บังคับ)
      </div>`;
  }
  document.getElementById('inputImage').addEventListener('change', (e) => handleImageSelect(e.target));
  const removeBtn = document.getElementById('removeImageBtn');
  if (removeBtn) removeBtn.addEventListener('click', removeImage);
}

/* ---------- post-product form sheet ---------- */
function openPostForm(){
  document.getElementById('postForm').reset();
  pickedFormZone = currentZone;
  pickedImageDataUrl = null;
  renderImagePreview();
  updateFormZonePick();
  document.getElementById('formError').classList.remove('show');
  document.getElementById('postOverlay').classList.add('open');
}
function closePostForm(){
  document.getElementById('postOverlay').classList.remove('open');
}
function pickFormZone(zone){
  pickedFormZone = zone;
  updateFormZonePick();
}
function updateFormZonePick(){
  document.getElementById('zonePickCity').classList.toggle('picked', pickedFormZone === 'city');
  document.getElementById('zonePickSamphrao').classList.toggle('picked', pickedFormZone === 'samphrao');
}

async function submitPost(e){
  e.preventDefault();
  if (isSubmitting) return;

  const shop = document.getElementById('inputShop').value.trim();
  const name = document.getElementById('inputName').value.trim();
  const price = document.getElementById('inputPrice').value.trim();
  const desc = document.getElementById('inputDesc').value.trim();
  const line = document.getElementById('inputLine').value.trim();
  const fb = document.getElementById('inputFb').value.trim();
  const ig = document.getElementById('inputIg').value.trim();

  const errorEl = document.getElementById('formError');
  if (!shop || !name || !price){
    errorEl.textContent = 'กรุณากรอกชื่อร้าน ชื่อสินค้า และราคาให้ครบ';
    errorEl.classList.add('show');
    return;
  }
  if (isNaN(Number(price)) || Number(price) <= 0){
    errorEl.textContent = 'กรุณากรอกราคาเป็นตัวเลขที่มากกว่า 0';
    errorEl.classList.add('show');
    return;
  }
  if (!line && !fb && !ig){
    errorEl.textContent = 'กรุณาระบุช่องทางติดต่ออย่างน้อย 1 ช่องทาง (LINE, Facebook หรือ Instagram)';
    errorEl.classList.add('show');
    return;
  }
  errorEl.classList.remove('show');

  const submitBtn = document.getElementById('submitPostBtn');
  isSubmitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = 'กำลังโพสต์...';

  try {
    await addDoc(postsCollection, {
      shop, name, price, desc,
      line, fb, ig,
      image: pickedImageDataUrl,
      zone: pickedFormZone,
      createdAt: serverTimestamp()
    });
    closePostForm();
    setZone(pickedFormZone);
  } catch (err) {
    console.error("Error adding post:", err);
    errorEl.textContent = 'โพสต์ไม่สำเร็จ ลองใหม่อีกครั้ง (ตรวจสอบการเชื่อมต่อ Firestore)';
    errorEl.classList.add('show');
  } finally {
    isSubmitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = 'โพสต์สินค้า';
  }
}

function closeOverlayOnBackdrop(e, overlayId){
  if (e.target.id === overlayId) {
    if (overlayId === 'detailOverlay') closeDetail();
    if (overlayId === 'postOverlay') closePostForm();
  }
}

/* ---------- expose to inline onclick handlers ---------- */
window.setZone = setZone;
window.openPostForm = openPostForm;
window.closePostForm = closePostForm;
window.pickFormZone = pickFormZone;
window.closeDetail = closeDetail;
window.closeOverlayOnBackdrop = closeOverlayOnBackdrop;

document.addEventListener('DOMContentLoaded', () => {
  renderImagePreview();
  document.getElementById('postForm').addEventListener('submit', submitPost);
  startListening();
});