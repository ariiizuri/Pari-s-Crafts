// script.js - simple cart functions stored in localStorage
const CART_KEY = 'pari_crafts_cart_v1';

// Get cart from localStorage
function getCart(){
  try{
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  }catch(e){
    return [];
  }
}

// Save cart to localStorage
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Add an item to the cart
function addToCart(title, price, opts){
  // opts is optional (string or object)
  const cart = getCart();
  cart.push({
    title: title,
    price: Number(price) || 0,
    opts: opts || '',
    qty: 1
  });
  saveCart(cart);
  alert(title + ' added to cart');
  // Update cart display if on cart page
  if(document.readyState === 'complete'){
    if(typeof renderCart === 'function') renderCart();
    if(typeof renderOrderSummary === 'function') renderOrderSummary();
  }
}

// --- Helper add functions for Shop inputs ---
function addKeychain(){
  const color = document.getElementById('kc-color').value || 'no color';
  const letter = document.getElementById('kc-letter').value || '';
  addToCart('Letter Keychain', 200, 'Color: ' + color + (letter ? ', Letter: ' + letter : ''));
}
function addBookmark(){
  const color = document.getElementById('bm-color').value || 'no color';
  addToCart('Bookmark', 200, 'Color: ' + color);
}
function addCustom(){
  const color = document.getElementById('cu-color').value || 'no color';
  const letter = document.getElementById('cu-letter').value || '';
  const name = document.getElementById('cu-name').value || '';
  addToCart('Custom', 300, 'Color: ' + color + (letter ? ', Letter: ' + letter : '') + (name ? ', Name: ' + name : ''));
}

// --- CART PAGE RENDERING ---
function renderCart(){
  const cartList = document.getElementById('cart-list');
  const cartTotalEl = document.getElementById('cart-total');
  if(!cartList) return;
  const cart = getCart();
  cartList.innerHTML = '';
  let total = 0;

  if(cart.length === 0){
    cartList.innerHTML = '<div style="padding:24px;text-align:center;color:#a33">Your cart is empty.</div>';
  } else {
    cart.forEach((it, idx) => {
      const item = document.createElement('div');
      item.className = 'item';
      const left = document.createElement('div');
      left.className = 'left';
      left.innerHTML = '<div style="font-weight:800">'+escapeHtml(it.title)+'</div>' +
                       '<div class="opts">'+escapeHtml(String(it.opts || ''))+'</div>';
      const right = document.createElement('div');
      right.style.textAlign = 'right';
      right.innerHTML = '<div style="font-weight:700">'+ (Number(it.price).toFixed(2)) + ' ksh</div>';

      // qty input
      const qtyWrap = document.createElement('div');
      qtyWrap.className = 'qty';
      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = 1;
      qtyInput.value = it.qty || 1;
      qtyInput.onchange = function(){
        const val = parseInt(this.value) || 1;
        const cart = getCart();
        cart[idx].qty = val;
        saveCart(cart);
        renderCart();
        if(typeof renderOrderSummary === 'function') renderOrderSummary();
      };
      qtyWrap.appendChild(qtyInput);

      // remove button
      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove';
      removeBtn.innerText = 'Remove';
      removeBtn.onclick = function(){
        const cart = getCart();
        cart.splice(idx,1);
        saveCart(cart);
        renderCart();
        if(typeof renderOrderSummary === 'function') renderOrderSummary();
      };

      right.appendChild(qtyWrap);
      right.appendChild(removeBtn);

      item.appendChild(left);
      item.appendChild(right);
      cartList.appendChild(item);

      total += Number(it.price) * Number(it.qty || 1);
    });
  }
  cartTotalEl.textContent = total.toFixed(2);
}


function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; });
}

// Clear cart
function clearCart(){
  if(!confirm('Clear all items from cart?')) return;
  saveCart([]);
  renderCart();
  if(typeof renderOrderSummary === 'function') renderOrderSummary();
}

function renderOrderSummary(){
  const area = document.getElementById('order-summary');
  if(!area) return;
  const cart = getCart();
  if(cart.length === 0){
    area.innerHTML = '<div style="color:#a33">Cart is empty.</div>';
    return;
  }
  let html = '';
  let subtotal = 0;
  cart.forEach(it=>{
    html += '<div style="margin-bottom:8px"><strong>' + escapeHtml(it.title) + '</strong><div style="font-size:13px;color:#6b3a3a">' + escapeHtml(String(it.opts||'')) + '</div><div style="font-weight:700">'+ (Number(it.price).toFixed(2)) + ' ksh</div></div>';
    subtotal += Number(it.price) * Number(it.qty || 1);
  });
  html += '<hr>';
  html += '<div style="display:flex;justify-content:space-between;font-weight:800"><div>Subtotal</div><div>' + subtotal.toFixed(2) + ' ksh</div></div>';
  area.innerHTML = html;
}


function confirmPurchase(){
  const name = (document.getElementById('cust-name')||{}).value || '';
  const phone = (document.getElementById('cust-phone')||{}).value || '';
  if(!name || !phone){
    alert('Please enter your name and phone number.');
    return;
  }
  const method = document.querySelector('input[name="pay"]:checked') ? document.querySelector('input[name="pay"]:checked').value : 'mpesa';
  
  alert('Thank you ' + name + '! Your order has been placed using ' + method + '.');
  saveCart([]); 
 
  renderCart();
  renderOrderSummary();
 
  location.href = 'index.html';
}


document.addEventListener('DOMContentLoaded', function(){
  if(document.getElementById('cart-list')) renderCart();
  if(document.getElementById('order-summary')) renderOrderSummary();
});




