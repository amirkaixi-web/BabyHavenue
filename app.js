// app.js - handles products, orders, reviews in localStorage and form submissions
// NOTE: This is a static, front-end-only solution using localStorage to persist data in the browser.
// To receive central emails/notifications you must add a backend or services like Formspree/EmailJS/Firebase.

const STORAGE_KEYS = {
  products: 'bh_products',
  orders: 'bh_orders',
  reviews: 'bh_reviews',
  messages: 'bh_messages',
  cart: 'bh_cart'
};

const sampleProducts = [
  {id:'p1', name:'Soft Baby Blanket', price:450, details:'Cozy cotton blanket, 80x100cm', img:''},
  {id:'p2', name:'Silicone Baby Bottle', price:300, details:'BPA-free 250ml', img:''},
  {id:'p3', name:'Baby Rattle Toy', price:120, details:'Non-toxic, easy to hold', img:''}
];

function loadFromStorage(key, fallback){ try{ const v=localStorage.getItem(key); return v?JSON.parse(v):fallback }catch(e){return fallback}}
function saveToStorage(key, data){ localStorage.setItem(key, JSON.stringify(data))}

function ensureInitialData(){
  let prods = loadFromStorage(STORAGE_KEYS.products, null);
  if(!prods){
    saveToStorage(STORAGE_KEYS.products, sampleProducts);
  }
  if(!loadFromStorage(STORAGE_KEYS.reviews, null)){
    saveToStorage(STORAGE_KEYS.reviews, []);
  }
  if(!loadFromStorage(STORAGE_KEYS.orders, null)){
    saveToStorage(STORAGE_KEYS.orders, []);
  }
  if(!loadFromStorage(STORAGE_KEYS.messages, null)){
    saveToStorage(STORAGE_KEYS.messages, []);
  }
  if(!loadFromStorage(STORAGE_KEYS.cart, null)){
    saveToStorage(STORAGE_KEYS.cart, []);
  }
}

// Render products
function renderProducts(){
  const list = document.getElementById('productList');
  list.innerHTML = '';
  let products = loadFromStorage(STORAGE_KEYS.products, []);
  products.forEach(p=>{
    const card = document.createElement('div');
    card.className='card product-card';
    const imgSrc = p.img || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-size="20">No Image</text></svg>';
    card.innerHTML = `
      <img alt="${p.name}" src="${imgSrc}">
      <div class="meta">
        <div>
          <div>${p.name}</div>
          <div class="product-price">&#2547; ${p.price}</div>
          <div class="product-details">${p.details || ''}</div>
        </div>
          <div>
          <button class="buyBtn" data-id="${p.id}">Add to cart</button>
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  // attach add-to-cart handlers
  document.querySelectorAll('.buyBtn').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = e.currentTarget.dataset.id;
      addToCart(id);
      updateCartBadge();
      // briefly show cart panel
      const panel = document.getElementById('cartPanel');
      panel && (panel.classList.add('open'));
      setTimeout(()=>{ panel && panel.classList.remove('open') }, 1200);
    })
  });
}

/* CART functions */
function loadCart(){ return loadFromStorage(STORAGE_KEYS.cart, []); }
function saveCart(c){ saveToStorage(STORAGE_KEYS.cart, c); }
function updateCartBadge(){
  const c = loadCart();
  const count = c.reduce((s,it)=>s+Number(it.quantity||0),0);
  const el = document.getElementById('cartCount'); if(el) el.textContent = count;
}
function addToCart(productId){
  let p = null;
  const products = loadFromStorage(STORAGE_KEYS.products, []);
  p = products.find(x=>x.id===productId);
  if(!p) return alert('Product not found');
  const cart = loadCart();
  const existing = cart.find(i=>i.id===productId);
  if(existing){ existing.quantity = Number(existing.quantity||0)+1; }
  else { cart.push({id:productId, name:p.name, price: Number(p.price||0), quantity:1}); }
  saveCart(cart);
  renderCartPanel();
}
function removeFromCart(productId){
  let cart = loadCart();
  cart = cart.filter(i=>i.id!==productId);
  saveCart(cart);
  renderCartPanel();
  updateCartBadge();
}
function renderCartPanel(){
  const panel = document.getElementById('cartPanel');
  const items = document.getElementById('cartItems');
  const cart = loadCart();
  items.innerHTML='';
  let total = 0;
  cart.forEach(it=>{
    const subtotal = Number(it.price)*Number(it.quantity);
    total += subtotal;
    const div = document.createElement('div');
    div.className='cart-item';
    div.innerHTML = `<div><strong>${it.name}</strong><br><small>${it.quantity} x &#2547; ${it.price}</small></div><button data-id="${it.id}" class="removeCartBtn">Remove</button>`;
    items.appendChild(div);
  });
  document.getElementById('cartTotal').textContent = '&#2547; '+total;
  items.querySelectorAll('.removeCartBtn').forEach(b=>{
    b.addEventListener('click', ()=>{ removeFromCart(b.dataset.id); });
  });
}
function toggleCartPanel(){
  const panel = document.getElementById('cartPanel');
  if(panel) panel.classList.toggle('open');
}
document.getElementById('clearCart').addEventListener('click', ()=>{
  if(confirm('Clear all items?')){ saveCart([]); renderCartPanel(); updateCartBadge(); }
});
document.getElementById('checkoutBtn').addEventListener('click', ()=>{
  const cart = loadCart();
  if(!cart.length) return alert('Cart is empty');
  alert('Proceeding to checkout. In a real app, this would go to a payment gateway.');
});
document.getElementById('cartBtn') && document.getElementById('cartBtn').addEventListener('click', toggleCartPanel);

// Order form
document.getElementById('orderForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const fullname = document.getElementById('fullname').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const product = document.getElementById('product').value.trim();
  const quantity = Number(document.getElementById('quantity').value);
  const address = document.getElementById('address').value.trim();
  if(!fullname||!phone||!product||!quantity||!address) return alert('All fields required');
  const orders = loadFromStorage(STORAGE_KEYS.orders, []);
  orders.unshift({id:'o'+Date.now(), fullname, phone, product, quantity, address, createdAt: new Date().toLocaleString()});
  saveToStorage(STORAGE_KEYS.orders, orders);
  alert('Order placed! Check admin panel.');
  document.getElementById('orderForm').reset();
});

// Review form
document.getElementById('reviewForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('revName').value.trim();
  const rating = Number(document.getElementById('revRating').value);
  const text = document.getElementById('revText').value.trim();
  if(!name||!rating||!text) return alert('All fields required');
  const reviews = loadFromStorage(STORAGE_KEYS.reviews, []);
  reviews.unshift({id:'r'+Date.now(), name, rating, text, approved:false, createdAt: new Date().toLocaleString()});
  saveToStorage(STORAGE_KEYS.reviews, reviews);
  alert('Review submitted! Admin will approve it.');
  document.getElementById('reviewForm').reset();
  renderReviews();
});

function renderReviews(){
  const revList = document.getElementById('reviewList');
  const reviews = loadFromStorage(STORAGE_KEYS.reviews, []).filter(r=>r.approved);
  revList.innerHTML = reviews.length? reviews.map(r=>`<div class="review"><strong>${r.name}</strong> - ${'⭐'.repeat(r.rating)}<p>${r.text}</p></div>`).join('') : '<div class="muted">No approved reviews yet</div>';
}

// Contact form
document.getElementById('contactForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const message = document.getElementById('contactMsg').value.trim();
  if(!name||!email||!message) return alert('All fields required');
  const messages = loadFromStorage(STORAGE_KEYS.messages, []);
  messages.unshift({id:'m'+Date.now(), name, email, message, createdAt: new Date().toLocaleString()});
  saveToStorage(STORAGE_KEYS.messages, messages);
  alert('Message sent! We will contact you soon.');
  document.getElementById('contactForm').reset();
});

// Init on page load
document.addEventListener('DOMContentLoaded', ()=>{
  ensureInitialData();
  renderProducts();
  updateCartBadge();
  renderReviews();
});
