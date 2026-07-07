/* Suvéna — shared cart logic (index.html + cart.html) */

// TODO: replace with the real WhatsApp number (country code + number, no + or spaces)
const WHATSAPP_NUMBER = '91XXXXXXXXXX';

const CART_KEY = 'suvena_cart';

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function cartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cartCount');
  if (!badge) return;
  const count = cartCount(getCart());
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

function addToCart(id, name, price) {
  const cart = getCart();
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price: Number(price), qty: 1 });
  }
  saveCart(cart);
  showToast(`${name} added to cart`);
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
}

function setQty(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function formatRupees(n) {
  return '₹' + n.toLocaleString('en-IN');
}

function showToast(message) {
  let toast = document.getElementById('suvenaToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'suvenaToast';
    toast.className = 'suvena-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function buildWhatsAppOrderLink(cart) {
  const lines = cart.map((item, i) =>
    `${i + 1}. ${item.name} x${item.qty} - ${formatRupees(item.price * item.qty)}`
  );
  const total = formatRupees(cartTotal(cart));
  const message =
    `Hi Suvéna, I'd like to place an order:\n\n` +
    lines.join('\n') +
    `\n\nTotal: ${total}` +
    `\n\nName:\nDelivery Address:\nPreferred Delivery Date:`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.addEventListener('DOMContentLoaded', updateCartBadge);
