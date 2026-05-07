const menu = [
  { id: 1, name: "Margherita Pizza", price: 299, category: "pizza", desc: "Classic cheese & tomato with fresh basil", img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400", rating: 4.5, veg: true },
  { id: 2, name: "Farmhouse Pizza", price: 399, category: "pizza", desc: "Loaded with veggies, capsicum, onion, tomato", img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", rating: 4.8, veg: true },
  { id: 3, name: "Cheese Burger", price: 149, category: "burger", desc: "Juicy veg patty with cheese slice", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", rating: 4.3, veg: true },
  { id: 4, name: "Chicken Burger", price: 199, category: "burger", desc: "Grilled chicken patty with mayo", img: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400", rating: 4.6, veg: false },
  { id: 5, name: "Butter Naan", price: 49, category: "indian", desc: "Soft tandoor naan with butter", img: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400", rating: 4.7, veg: true },
  { id: 6, name: "Paneer Tikka", price: 249, category: "indian", desc: "Grilled cottage cheese with spices", img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400", rating: 4.9, veg: true },
  { id: 7, name: "Cold Coffee", price: 99, category: "drinks", desc: "Chilled & creamy with ice cream", img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400", rating: 4.4, veg: true },
  { id: 8, name: "Chicken Biryani", price: 349, category: "indian", desc: "Hyderabadi dum biryani", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400", rating: 4.8, veg: false }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentCategory = 'all';
let discount = 0;
let appliedCoupon = '';
let selectedItemId = null;
let vegOnlyFilter = false;

// Page load
displayMenu(menu);
updateCart();

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.innerText = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function displayMenu(items) {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";
  
  let filteredItems = items;
  if(vegOnlyFilter) {
    filteredItems = items.filter(item => item.veg);
  }
  
  if(filteredItems.length === 0) {
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding:50px; color:#999;"><i class="fas fa-search" style="font-size:60px;"></i><p>No items found</p></div>';
    return;
  }
  
  filteredItems.forEach(item => {
    const cartItem = cart.find(c => c.id === item.id);
    const qty = cartItem ? cartItem.qty : 0;
    const stars = '★'.repeat(Math.floor(item.rating)) + '☆'.repeat(5-Math.floor(item.rating));
    const isWishlisted = wishlist.includes(item.id);
    
    grid.innerHTML += `
      <div class="food-card">
        <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${item.id})">
          <i class="fas fa-heart"></i>
        </button>
        <div class="veg-badge ${item.veg ? '' : 'non-veg'}">
          <div class="dot"></div>
        </div>
        <img src="${item.img}" alt="${item.name}" onclick="showItemDetail(${item.id})">
        <div class="food-info">
          <h3 onclick="showItemDetail(${item.id})">${item.name}</h3>
          <div class="rating">${stars} ${item.rating}</div>
          <p>${item.desc}</p>
          <div class="food-footer">
            <span class="price">₹${item.price}</span>
            ${qty === 0 ? 
              `<button class="add-btn" onclick="addToCart(${item.id})">Add</button>` :
              `<div class="quantity">
                <button onclick="updateQty(${item.id}, -1)">-</button>
                <span>${qty}</span>
                <button onclick="updateQty(${item.id}, 1)">+</button>
              </div>`
            }
          </div>
        </div>
      </div>
    `;
  });
}

function toggleWishlist(id) {
  const index = wishlist.indexOf(id);
  if(index > -1) {
    wishlist.splice(index, 1);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(id);
    showToast('Added to wishlist ❤️');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  displayMenu(filterByCategory(currentCategory));
}

function showWishlist() {
  const wishlistItems = menu.filter(item => wishlist.includes(item.id));
  if(wishlistItems.length === 0) {
    showToast('Your wishlist is empty');
    return;
  }
  displayMenu(wishlistItems);
}

function showItemDetail(id) {
  const item = menu.find(m => m.id === id);
  selectedItemId = id;
  const stars = '★'.repeat(Math.floor(item.rating)) + '☆'.repeat(5-Math.floor(item.rating));
  
  document.getElementById('modalImg').src = item.img;
  document.getElementById('modalName').innerText = item.name;
  document.getElementById('modalRating').innerHTML = `${stars} ${item.rating} • ${item.veg ? '🟢 Veg' : '🔴 Non-Veg'}`;
  document.getElementById('modalDesc').innerText = item.desc;
  document.getElementById('modalPrice').innerText = `₹${item.price}`;
  document.getElementById('itemModal').style.display = 'block';
}

function closeItemModal() {
  document.getElementById('itemModal').style.display = 'none';
}

function addToCartFromModal() {
  addToCart(selectedItemId);
  closeItemModal();
}

function addToCart(id) {
  const item = menu.find(m => m.id === id);
  const existing = cart.find(c => c.id === id);
  
  if(existing) {
    existing.qty++;
  } else {
    cart.push({...item, qty: 1});
  }
  
  showToast(`${item.name} added to cart!`);
  saveCart();
  displayMenu(filterByCategory(currentCategory));
}

function updateQty(id, change) {
  const item = cart.find(c => c.id === id);
  if(!item) return;
  
  item.qty += change;
  if(item.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
    showToast('Item removed from cart');
  }
  
  saveCart();
  displayMenu(filterByCategory(currentCategory));
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const subTotal = document.getElementById("subTotal");
  const cartTotal = document.getElementById("cartTotal");
  
  if(cart.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart"><i class="fas fa-shopping-cart"></i><p>Your cart is empty</p><p>Add some delicious food!</p></div>`;
    cartCount.innerText = 0;
    subTotal.innerText = 0;
    cartTotal.innerText = 40;
    document.getElementById("finalAmount").innerText = 40;
    return;
  }
  
  cartItems.innerHTML = "";
  let total = 0;
  let count = 0;
  
  cart.forEach(item => {
    total += item.price * item.qty;
    count += item.qty;
    cartItems.innerHTML += `
      <div class="cart-item">
        <img src="${item.img}">
        <div style="flex:1">
          <h4>${item.name}</h4>
          <p>₹${item.price} x ${item.qty}</p>
        </div>
        <div class="quantity">
          <button onclick="updateQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="updateQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `;
  });
  
  const deliveryFee = total >= 299 ? 0 : 40;
  const finalTotal = total + deliveryFee - discount;
  
  cartCount.innerText = count;
  subTotal.innerText = total;
  cartTotal.innerText = finalTotal;
  document.getElementById("finalAmount").innerText = finalTotal;
}

function applyCoupon() {
  const code = document.getElementById("couponCode").value.toUpperCase();
  const msg = document.getElementById("discountMsg");
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  
  if(subtotal < 299) {
    msg.innerText = "⚠️ Minimum order ₹299 required";
    msg.style.color = "#f44336";
    return;
  }
  
  if(code === "GANESH50" && !appliedCoupon) {
    discount = 50;
    appliedCoupon = code;
    msg.innerText = "✅ Coupon applied! ₹50 off";
    msg.style.color = "#4CAF50";
    showToast('Coupon applied successfully!');
  } else if(appliedCoupon) {
    msg.innerText = "⚠️ Coupon already applied!";
    msg.style.color = "#ff6b35";
  } else {
    msg.innerText = "❌ Invalid coupon code";
    msg.style.color = "#f44336";
  }
  updateCart();
}

function toggleVegFilter() {
  vegOnlyFilter = document.getElementById('vegOnly').checked;
  displayMenu(filterByCategory(currentCategory));
}

function filterCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll('.categories button').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  displayMenu(filterByCategory(cat));
}

function filterByCategory(cat) {
  return cat === 'all' ? menu : menu.filter(m => m.category === cat);
}

function searchFood() {
  const query = document.getElementById("searchBox").value.toLowerCase();
  const filtered = menu.filter(m => m.name.toLowerCase().includes(query) || m.desc.toLowerCase().includes(query));
  displayMenu(filtered);
}

function toggleCart() {
  document.getElementById("cartSidebar").classList.toggle("active");
}

function showCheckout() {
  if(cart.length === 0) return showToast("Cart is empty! Add some items first.");
  document.getElementById("checkoutModal").style.display = "block";
}

function closeCheckout() {
  document.getElementById("checkoutModal").style.display = "none";
}

function confirmOrder() {
  const name = document.getElementById("custName").value;
  const phone = document.getElementById("custPhone").value;
  const address = document.getElementById("custAddress").value;
  const slot = document.getElementById("deliverySlot").value;
  
  if(!name || !phone || !address || !slot) return showToast("Please fill all details");
  if(phone.length !== 10) return showToast("Please enter valid 10-digit phone number");
  
  const orderHistory = JSON.parse(localStorage.getItem('orders')) || [];
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryFee = subtotal >= 299 ? 0 : 40;
  const order = {
    id: Date.now(),
    name, phone, address, slot,
    items: cart,
    subtotal: subtotal,
    discount: discount,
    delivery: deliveryFee,
    total: subtotal + deliveryFee - discount,
    date: new Date().toLocaleString(),
    status: "Confirmed"
  };
  orderHistory.push(order);
  localStorage.setItem('orders', JSON.stringify(orderHistory));
  
  showToast(`🎉 Order #${order.id} Confirmed!`);
  
  setTimeout(() => {
    alert(`Order Confirmed! 🎉\n\nOrder ID: #${order.id}\nName: ${name}\nTotal: ₹${order.total}\nDelivery: ${slot}\n\nThank you for ordering!`);
  }, 500);
  
  cart = [];
  discount = 0;
  appliedCoupon = '';
  document.getElementById("discountMsg").innerText = '';
  document.getElementById("couponCode").value = '';
  document.getElementById("custName").value = '';
  document.getElementById("custPhone").value = '';
  document.getElementById("custAddress").value = '';
  document.getElementById("deliverySlot").value = '';
  saveCart();
  closeCheckout();
  toggleCart();
  displayMenu(menu);
}

function showHistory() {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  if(orders.length === 0) return showToast("No previous orders found!");
  
  let historyText = "📜 Your Order History:\n\n";
  orders.slice(-5).reverse().forEach((order, index) => {
    historyText += `Order #${orders.length - index}\n`;
    historyText += `ID: ${order.id}\n`;
    historyText += `Date: ${order.date}\n`;
    historyText += `Slot: ${order.slot || 'ASAP'}\n`;
    historyText += `Items: ${order.items.map(i => `${i.name} x${i.qty}`).join(', ')}\n`;
    historyText += `Total: ₹${order.total}\n`;
    historyText += `Status: ${order.status}\n`;
    historyText += `─────────────────\n\n`;
  });
  alert(historyText);
}