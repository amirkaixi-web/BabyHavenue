// admin.js - admin panel for Baby Havenue
const ADMIN_PASS = 'Kingkhan@0012';
const STORAGE_KEYS = {
  products: 'bh_products',
  orders: 'bh_orders',
  reviews: 'bh_reviews',
  messages: 'bh_messages'
};

function load(key){ try{ const v=localStorage.getItem(key); return v?JSON.parse(v):[] }catch(e){return []}}
function save(key,data){ localStorage.setItem(key, JSON.stringify(data))}

// Login
document.getElementById('loginBtn').addEventListener('click', ()=>{
  const p = document.getElementById('adminPass').value;
  if(p===ADMIN_PASS){
    document.getElementById('loginCard').style.display='none';
    document.getElementById('adminArea').style.display='block';
    refreshAll();
  } else {
    document.getElementById('loginMessage').textContent = 'Incorrect password';
  }
});
document.getElementById('logoutBtn').addEventListener('click', ()=>{
  document.getElementById('adminPass').value='';
  document.getElementById('adminArea').style.display='none';
  document.getElementById('loginCard').style.display='block';
});

// PRODUCT editor & list
const productForm = document.getElementById('productForm');
productForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const id = document.getElementById('prodId').value || ('p'+Date.now());
  const name = document.getElementById('prodName').value.trim();
  const price = Number(document.getElementById('prodPrice').value);
  const details = document.getElementById('prodDetails').value.trim();
  let img = '';
  const file = document.getElementById('prodImage').files[0];
  if(file){
    img = await toBase64(file);
  } else {
    // preserve existing if editing
    const existing = load(STORAGE_KEYS.products).find(p=>p.id===id);
    img = existing?existing.img:'';
  }

  // handle variants: read rows from DOM, allow up to 10
  const variantRows = Array.from(document.querySelectorAll('.variant-row'));
  const variants = [];
  // when editing, try to preserve existing variant imgs if no new file provided
  const existingProduct = load(STORAGE_KEYS.products).find(p=>p.id===id) || {variants:[]};
  for(let i=0;i<variantRows.length && i<10;i++){
    const row = variantRows[i];
    const vname = (row.querySelector('.variant-name').value || '').trim();
    const vfile = row.querySelector('.variant-file').files[0];
    let vimg = '';
    if(vfile){
      vimg = await toBase64(vfile);
    } else if(existingProduct.variants && existingProduct.variants[i]){
      vimg = existingProduct.variants[i].img || '';
    }
    if(vname){
      variants.push({id: existingProduct.variants && existingProduct.variants[i] ? existingProduct.variants[i].id : ('v'+Date.now()+i), name:vname, img:vimg});
    }
  }
  let products = load(STORAGE_KEYS.products);
  const exists = products.findIndex(p=>p.id===id);
  const item = {id,name,price,details,img, variants};
  if(exists>=0) products[exists]=item; else products.unshift(item);
  save(STORAGE_KEYS.products, products);
  alert('Product saved and published.');
  productForm.reset();
  // clear variant UI after save
  document.getElementById('variantList').innerHTML='';
  refreshProductsAdmin();
  window.opener && window.opener.location && window.opener.location.reload && window.opener.location.reload();
});

document.getElementById('newProd').addEventListener('click', ()=>{ productForm.reset(); document.getElementById('prodId').value=''; });

// Variant UI helpers
const variantListEl = document.getElementById('variantList');
function addVariantRow(v){
  const idx = variantListEl.querySelectorAll('.variant-row').length;
  if(idx>=10) return alert('Maximum 10 variants allowed');
  const div = document.createElement('div');
  div.className = 'variant-row';
  div.style.display='flex';
  div.style.gap='8px';
  div.style.alignItems='center';
  div.innerHTML = `
    <input class="variant-name" placeholder="Variant name (e.g. Red, 0-3 months)" style="flex:1" value="${v && v.name?escapeHtml(v.name):''}">
    <input class="variant-file" type="file" accept="image/*" style="width:220px">
    <button type="button" class="removeVariant">Remove</button>
  `;
  variantListEl.appendChild(div);
  div.querySelector('.removeVariant').addEventListener('click', ()=>{ div.remove(); });
}
function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

document.getElementById('addVariant').addEventListener('click', ()=> addVariantRow());
document.getElementById('clearVariants').addEventListener('click', ()=>{ if(confirm('Clear all variant fields?')) variantListEl.innerHTML=''; });

async function toBase64(file){
  return new Promise((res,rej)=>{
    const reader = new FileReader();
    reader.onload = ()=>res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

function refreshProductsAdmin(){
  const wrap = document.getElementById('productListAdmin');
  wrap.innerHTML='';
  const products = load(STORAGE_KEYS.products);
  products.forEach(p=>{
    const div=document.createElement('div');
    div.className='card';
    const variantCount = p.variants?`<div style="margin-top:6px;font-size:.9rem;color:#666">Variants: ${p.variants.length}</div>`:'';
    div.innerHTML = `<strong>${p.name}</strong> - &#2547; ${p.price} <div class="product-details">${p.details||''}</div> ${variantCount}
      <div style="margin-top:8px"><button data-id="${p.id}" class="editProd">Edit</button> <button data-id="${p.id}" class="delProd">Delete</button></div>`;
    wrap.appendChild(div);
  });
  wrap.querySelectorAll('.editProd').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id=b.dataset.id;
      const p = load(STORAGE_KEYS.products).find(x=>x.id===id);
      if(p){
        document.getElementById('prodId').value=p.id;
        document.getElementById('prodName').value=p.name;
        document.getElementById('prodPrice').value=p.price;
        document.getElementById('prodDetails').value=p.details;
        // populate variants UI
        document.getElementById('variantList').innerHTML='';
        if(p.variants && p.variants.length){
          p.variants.forEach(v=> addVariantRow(v));
        }
        window.scrollTo({top:0,behavior:'smooth'});
      }
    });
  });
  wrap.querySelectorAll('.delProd').forEach(b=>{
    b.addEventListener('click', ()=>{
      if(!confirm('Delete product?')) return;
      let arr = load(STORAGE_KEYS.products).filter(x=>x.id!==b.dataset.id);
      save(STORAGE_KEYS.products, arr);
      refreshProductsAdmin();
    });
  });
}

// Orders
function refreshOrders(){
  const wrap = document.getElementById('ordersList');
  const orders = load(STORAGE_KEYS.orders);
  wrap.innerHTML = orders.length? orders.map(o=>`<div class="card"><strong>${o.fullname}</strong> · ${o.phone} · ${o.product} · qty:${o.quantity} <div>${o.address}</div><small class="muted">${o.createdAt}</small>
    <div><button data-id="${o.id}" class="delOrder">Delete</button></div>
    </div>`).join('') : '<div class="muted">No orders</div>';

  // attach delete handlers for orders
  wrap.querySelectorAll('.delOrder').forEach(b=>{
    b.addEventListener('click', ()=>{
      if(!confirm('Delete this order?')) return;
      const id = b.dataset.id;
      let arr = load(STORAGE_KEYS.orders).filter(x=>x.id!==id);
      save(STORAGE_KEYS.orders, arr);
      refreshOrders();
    });
  });
}

// Messages
function refreshMessages(){
  const wrap = document.getElementById('messagesList');
  const msgs = load(STORAGE_KEYS.messages);
  wrap.innerHTML = msgs.length? msgs.map(m=>`<div class="card"><strong>${m.name}</strong> · ${m.email} <div>${m.message}</div><small class="muted">${m.createdAt}</small>
    <div><button data-id="${m.id}" class="delMsg">Delete</button></div>
    </div>`).join('') : '<div class="muted">No messages</div>';

  // attach delete handlers for messages
  wrap.querySelectorAll('.delMsg').forEach(b=>{
    b.addEventListener('click', ()=>{
      if(!confirm('Delete this message?')) return;
      const id = b.dataset.id;
      let arr = load(STORAGE_KEYS.messages).filter(x=>x.id!==id);
      save(STORAGE_KEYS.messages, arr);
      refreshMessages();
    });
  });
}

// Reviews
function refreshReviews(){
  const wrap = document.getElementById('reviewsList');
  const reviews = load(STORAGE_KEYS.reviews);
  wrap.innerHTML = reviews.length? reviews.map(r=>`<div class="card"><strong>${r.name}</strong> · ${r.rating} stars <div>${r.text}</div><small class="muted">${r.createdAt} · ${r.approved?'<b>Approved</b>':'Pending'}</small>
    <div>${r.approved?'':`<button data-id="${r.id}" class="approveReview">Approve</button>`} <button data-id="${r.id}" class="delReview">Delete</button></div>
    </div>`).join('') : '<div class="muted">No reviews</div>';

  // approve handlers for reviews
  wrap.querySelectorAll('.approveReview').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id=b.dataset.id;
      let rev = load(STORAGE_KEYS.reviews);
      rev = rev.map(r=> r.id===id?({...r,approved:true}):r );
      save(STORAGE_KEYS.reviews, rev);
      refreshReviews();
      alert('Review approved and published.');
    });
  });

  // delete handlers for all reviews
  wrap.querySelectorAll('.delReview').forEach(b=>{
    b.addEventListener('click', ()=>{
      if(!confirm('Delete review?')) return;
      let rev = load(STORAGE_KEYS.reviews).filter(r=>r.id!==b.dataset.id);
      save(STORAGE_KEYS.reviews, rev);
      refreshReviews();
    });
  });
}

function refreshAll(){
  refreshProductsAdmin();
  refreshOrders();
  refreshMessages();
  refreshReviews();
}

// Auto-refresh when opening admin after changes
setInterval(()=>{
  if(document.getElementById('adminArea') && document.getElementById('adminArea').style.display!=='none'){
    refreshAll();
  }
}, 2000);
