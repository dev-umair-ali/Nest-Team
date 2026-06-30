/* ===== Config ===== */
const PRODUCTS = [
  {
    id: 'cow-milk',
    name: 'Fresh Cow Milk',
    price: 220,
    unit: '/ litre',
    description: 'Rich, creamy cow milk from pasture-raised cattle. Delivered chilled within hours of milking.',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&q=80',
    badge: 'Bestseller'
  },
  {
    id: 'buffalo-milk',
    name: 'Fresh Buffalo Milk',
    price: 280,
    unit: '/ litre',
    description: 'Thick, nutritious buffalo milk with higher fat content. Perfect for tea, coffee, and desserts.',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=800&q=80',
    badge: 'Premium'
  },
  {
    id: 'yogurt',
    name: 'Fresh Yogurt',
    price: 180,
    unit: '/ 500g',
    description: 'Creamy, probiotic-rich yogurt made from our farm-fresh milk. No artificial thickeners.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
    badge: 'Natural'
  },
  {
    id: 'desi-ghee',
    name: 'Desi Ghee',
    price: 2500,
    unit: '/ kg',
    description: 'Traditional hand-churned desi ghee with rich aroma and golden color. Made from pure buffalo cream.',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80',
    badge: 'Artisan'
  }
];

const WHATSAPP_NUMBER = '923001234567';
const FREE_DELIVERY_MIN = 1000;
const DELIVERY_FEE = 150;

const PAYMENT_INFO = {
  cod: '<strong>Cash on Delivery</strong> — Pay the delivery rider when your fresh dairy arrives at your doorstep.',
  jazzcash: '<strong>JazzCash / EasyPaisa</strong><br>Send payment to: <strong>0300 1234567</strong><br>Account Title: <strong>Pure Nest Farms</strong><br><em>Share screenshot after placing order.</em>',
  bank: '<strong>Bank Transfer</strong><br>Bank: <strong>HBL</strong><br>Account: <strong>1234 5678 9012 34</strong><br>Title: <strong>Pure Nest Farms</strong><br><em>Transfer before delivery for prepaid orders.</em>'
};

/* ===== Cart State ===== */
let cart = JSON.parse(localStorage.getItem('purenest-cart')) || [];

/* ===== DOM ===== */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const cartBtn = $('#cartBtn');
const cartCount = $('#cartCount');
const cartItemLabel = $('#cartItemLabel');
const cartSidebar = $('#cartSidebar');
const cartOverlay = $('#cartOverlay');
const cartClose = $('#cartClose');
const cartItems = $('#cartItems');
const cartEmpty = $('#cartEmpty');
const cartFooter = $('#cartFooter');
const cartSubtotal = $('#cartSubtotal');
const cartDelivery = $('#cartDelivery');
const cartTotal = $('#cartTotal');
const cartCheckout = $('#cartCheckout');
const cartClear = $('#cartClear');
const cartShopBtn = $('#cartShopBtn');
const cartDeliveryBar = $('#cartDeliveryBar');
const deliveryFill = $('#deliveryFill');
const deliveryMsg = $('#deliveryMsg');
const productsGrid = $('#productsGrid');
const toast = $('#toast');
const toastMsg = $('#toastMsg');

const checkoutOverlay = $('#checkoutOverlay');
const checkoutModal = $('#checkoutModal');
const checkoutBack = $('#checkoutBack');
const checkoutClose = $('#checkoutClose');
const checkoutItems = $('#checkoutItems');
const checkoutSubtotal = $('#checkoutSubtotal');
const checkoutDelivery = $('#checkoutDelivery');
const checkoutTotal = $('#checkoutTotal');
const paymentDetails = $('#paymentDetails');
const placeOrderBtn = $('#placeOrderBtn');
const checkoutForm = $('#checkoutForm');
const toPaymentBtn = $('#toPaymentBtn');
const toConfirmBtn = $('#toConfirmBtn');
const paymentStepTotal = $('#paymentStepTotal');
const checkoutBackLabel = $('#checkoutBackLabel');
const confirmDelivery = $('#confirmDelivery');
const confirmPayment = $('#confirmPayment');
const confirmItems = $('#confirmItems');
const confirmTotal = $('#confirmTotal');
const addedPopup = $('#addedPopup');
const addedPopupImg = $('#addedPopupImg');
const addedPopupName = $('#addedPopupName');

let currentCheckoutStep = 1;
let addedPopupTimer;

const successOverlay = $('#successOverlay');
const successModal = $('#successModal');
const successMsg = $('#successMsg');
const orderIdEl = $('#orderId');
const successDone = $('#successDone');

/* ===== Products ===== */
function renderProducts() {
  if (!productsGrid) return;

  productsGrid.innerHTML = PRODUCTS.map((p) => `
    <article class="product-card reveal" data-id="${p.id}">
      <div class="product-card__visual">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <div class="product-card__overlay"></div>
        <span class="product-card__badge">${p.badge}</span>
        <div class="product-card__body">
          <h3>${p.name}</h3>
          <p>${p.description}</p>
          <div class="product-card__meta">
            <div class="product-card__price">Rs. ${p.price.toLocaleString()}<small>${p.unit}</small></div>
            <div class="product-card__actions">
              <button type="button" class="btn btn--primary add-to-cart" data-id="${p.id}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M12 5v14M5 12h14"/></svg>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  `).join('');

  observeReveals();
}

/* ===== Cart Helpers ===== */
function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function getCartSubtotal() {
  return cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function getDeliveryFee(subtotal) {
  return subtotal >= FREE_DELIVERY_MIN ? 0 : (subtotal > 0 ? DELIVERY_FEE : 0);
}

function getCartTotal() {
  const sub = getCartSubtotal();
  return sub + getDeliveryFee(sub);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function saveCart() {
  localStorage.setItem('purenest-cart', JSON.stringify(cart));
}

/* ===== Cart Actions ===== */
function addToCart(id, openSidebar = true) {
  const product = getProduct(id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }

  saveCart();
  updateCartUI();
  animateCartBtn();
  showAddedPopup(product);
  showToast(`${product.name} added to cart!`);

  if (openSidebar) {
    openCart();
  }
}

function showAddedPopup(product) {
  if (!addedPopup || !product) return;
  if (addedPopupImg) {
    addedPopupImg.src = product.image;
    addedPopupImg.alt = product.name;
  }
  if (addedPopupName) addedPopupName.textContent = product.name;
  addedPopup.hidden = false;
  clearTimeout(addedPopupTimer);
  addedPopupTimer = setTimeout(() => {
    addedPopup.hidden = true;
  }, 4000);
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  updateCartUI();
}

function updateQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
  } else {
    saveCart();
    updateCartUI();
  }
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const count = getCartCount();
  const subtotal = getCartSubtotal();
  const delivery = getDeliveryFee(subtotal);
  const total = subtotal + delivery;

  cartCount.textContent = count;
  cartCount.classList.toggle('visible', count > 0);

  if (cartItemLabel) {
    cartItemLabel.textContent = `${count} item${count !== 1 ? 's' : ''}`;
  }

  if (cart.length === 0) {
    if (cartEmpty) cartEmpty.style.display = 'block';
    if (cartFooter) cartFooter.hidden = true;
    if (cartDeliveryBar) cartDeliveryBar.hidden = true;
    cartItems.querySelectorAll('.cart-item').forEach((el) => el.remove());
    return;
  }

  if (cartEmpty) cartEmpty.style.display = 'none';
  if (cartFooter) cartFooter.hidden = false;
  if (cartDeliveryBar) cartDeliveryBar.hidden = false;

  if (cartSubtotal) cartSubtotal.textContent = `Rs. ${subtotal.toLocaleString()}`;
  if (cartDelivery) {
    cartDelivery.textContent = delivery === 0 ? 'FREE' : `Rs. ${delivery}`;
    cartDelivery.style.color = delivery === 0 ? 'var(--green)' : '';
  }
  if (cartTotal) cartTotal.textContent = `Rs. ${total.toLocaleString()}`;

  const progress = Math.min((subtotal / FREE_DELIVERY_MIN) * 100, 100);
  if (deliveryFill) deliveryFill.style.width = `${progress}%`;
  if (deliveryMsg) {
    if (subtotal >= FREE_DELIVERY_MIN) {
      deliveryMsg.textContent = 'You qualify for FREE delivery!';
    } else {
      const remaining = FREE_DELIVERY_MIN - subtotal;
      deliveryMsg.textContent = `Add Rs. ${remaining.toLocaleString()} more for free delivery`;
    }
  }

  cartItems.querySelectorAll('.cart-item').forEach((el) => el.remove());

  cart.forEach((item) => {
    const product = getProduct(item.id);
    if (!product) return;

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img class="cart-item__img" src="${product.image}" alt="${product.name}" />
      <div class="cart-item__info">
        <div class="cart-item__row">
          <h4>${product.name}</h4>
          <span class="price">Rs. ${(product.price * item.qty).toLocaleString()}</span>
        </div>
        <span class="cart-item__unit">Rs. ${product.price.toLocaleString()}${product.unit} each</span>
        <div class="cart-item__qty">
          <button type="button" class="qty-minus" data-id="${item.id}" aria-label="Decrease">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-plus" data-id="${item.id}" aria-label="Increase">+</button>
        </div>
      </div>
      <button type="button" class="cart-item__remove" data-id="${item.id}" aria-label="Remove">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    cartItems.appendChild(el);
  });
}

/* ===== Cart Open/Close ===== */
function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
  if (!checkoutModal || !checkoutModal.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

/* ===== Checkout Steps ===== */
function setCheckoutStep(step) {
  currentCheckoutStep = step;

  $$('.checkout-panel').forEach((p) => p.classList.remove('checkout-panel--active'));
  const panel = $(`#checkoutStep${step}`);
  if (panel) panel.classList.add('checkout-panel--active');

  $$('.checkout-step').forEach((el) => {
    const s = Number(el.dataset.step);
    el.classList.remove('checkout-step--active', 'checkout-step--done');
    if (s === step) el.classList.add('checkout-step--active');
    else if (s < step) el.classList.add('checkout-step--done');
  });

  const titles = { 1: 'Delivery Details', 2: 'Payment Method', 3: 'Confirm Order' };
  const backLabels = { 1: 'Back to Cart', 2: 'Back to Delivery', 3: 'Back to Payment' };
  if ($('#checkoutTitle')) $('#checkoutTitle').textContent = titles[step] || 'Checkout';
  if (checkoutBackLabel) checkoutBackLabel.textContent = backLabels[step] || 'Back';

  if (step === 2) {
    updatePaymentDetails();
    if (paymentStepTotal) paymentStepTotal.textContent = `Rs. ${getCartTotal().toLocaleString()}`;
  }
  if (step === 3) renderConfirmPage();
}

function openCheckout() {
  if (cart.length === 0) {
    showToast('Your cart is empty');
    return;
  }

  closeCart();
  renderCheckoutSummary();
  setCheckoutStep(1);

  if (checkoutOverlay) checkoutOverlay.classList.add('open');
  if (checkoutModal) checkoutModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  if (checkoutOverlay) checkoutOverlay.classList.remove('open');
  if (checkoutModal) checkoutModal.classList.remove('open');
  document.body.style.overflow = '';
  setCheckoutStep(1);
}

function goCheckoutBack() {
  if (currentCheckoutStep === 1) {
    closeCheckout();
    openCart();
  } else {
    setCheckoutStep(currentCheckoutStep - 1);
  }
}

function goToPayment() {
  if (!validateCheckoutForm()) return;
  setCheckoutStep(2);
}

function goToConfirm() {
  setCheckoutStep(3);
}

function renderConfirmPage() {
  const name = $('#custName').value.trim();
  const phone = $('#custPhone').value.trim();
  const address = $('#custAddress').value.trim();
  const notes = $('#custNotes').value.trim();
  const payment = getSelectedPaymentLabel();
  const total = getCartTotal();

  if (confirmDelivery) {
    confirmDelivery.innerHTML = `
      <p><strong>${name}</strong></p>
      <p>${phone}</p>
      <p>${address}</p>
      ${notes ? `<p><em>Note: ${notes}</em></p>` : ''}
    `;
  }
  if (confirmPayment) {
    confirmPayment.innerHTML = `<p><strong>${payment}</strong></p>`;
  }
  if (confirmItems) {
    confirmItems.innerHTML = cart.map((item) => {
      const p = getProduct(item.id);
      if (!p) return '';
      return `<div class="confirm-item"><span>${p.name} × ${item.qty}</span><strong>Rs. ${(p.price * item.qty).toLocaleString()}</strong></div>`;
    }).join('');
  }
  if (confirmTotal) confirmTotal.textContent = `Rs. ${total.toLocaleString()}`;
}

function renderCheckoutSummary() {
  const subtotal = getCartSubtotal();
  const delivery = getDeliveryFee(subtotal);
  const total = subtotal + delivery;

  checkoutItems.innerHTML = cart.map((item) => {
    const p = getProduct(item.id);
    if (!p) return '';
    return `
      <div class="checkout-order__item">
        <img src="${p.image}" alt="${p.name}" />
        <div class="checkout-order__item-info">
          <strong>${p.name}</strong>
          <span>Qty: ${item.qty} × Rs. ${p.price.toLocaleString()}</span>
        </div>
        <span class="checkout-order__item-price">Rs. ${(p.price * item.qty).toLocaleString()}</span>
      </div>
    `;
  }).join('');

  checkoutSubtotal.textContent = `Rs. ${subtotal.toLocaleString()}`;
  checkoutDelivery.textContent = delivery === 0 ? 'FREE' : `Rs. ${delivery}`;
  checkoutTotal.textContent = `Rs. ${total.toLocaleString()}`;
}

function updatePaymentDetails() {
  const selected = document.querySelector('input[name="payment"]:checked');
  const method = selected ? selected.value : 'cod';
  paymentDetails.innerHTML = PAYMENT_INFO[method] || '';
}

function getSelectedPaymentLabel() {
  const selected = document.querySelector('input[name="payment"]:checked');
  if (!selected) return 'Cash on Delivery';
  const labels = { cod: 'Cash on Delivery', jazzcash: 'JazzCash / EasyPaisa', bank: 'Bank Transfer' };
  return labels[selected.value] || selected.value;
}

function validateCheckoutForm() {
  const name = $('#custName');
  const phone = $('#custPhone');
  const address = $('#custAddress');
  let valid = true;

  [name, phone, address].forEach((field) => {
    field.classList.remove('error');
    if (!field.value.trim()) {
      field.classList.add('error');
      valid = false;
    }
  });

  if (!valid) showToast('Please fill in all required fields');
  return valid;
}

function placeOrder() {
  if (!validateCheckoutForm()) {
    setCheckoutStep(1);
    return;
  }

  const name = $('#custName').value.trim();
  const phone = $('#custPhone').value.trim();
  const address = $('#custAddress').value.trim();
  const notes = $('#custNotes').value.trim();
  const payment = getSelectedPaymentLabel();
  const orderId = `PN-${Date.now().toString().slice(-6)}`;
  const total = getCartTotal();

  localStorage.setItem('purenest-last-order', JSON.stringify({
    orderId, name, phone, address, notes, payment, total, items: [...cart], date: new Date().toISOString()
  }));

  closeCheckout();
  clearCart();
  if (checkoutForm) checkoutForm.reset();

  if (orderIdEl) orderIdEl.textContent = orderId;
  if (successMsg) {
    successMsg.textContent = `Thank you, ${name}! We'll call you at ${phone} within 30 minutes to confirm your delivery.`;
  }
  if (successOverlay) successOverlay.classList.add('open');
  if (successModal) successModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSuccess() {
  successOverlay.classList.remove('open');
  successModal.classList.remove('open');
  document.body.style.overflow = '';
}

/* ===== Toast ===== */
let toastTimer;
function showToast(message) {
  toastMsg.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

function animateCartBtn() {
  cartBtn.style.transform = 'scale(1.2)';
  setTimeout(() => { cartBtn.style.transform = ''; }, 250);
}

/* ===== Event Delegation ===== */
if (productsGrid) {
  productsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    addToCart(btn.dataset.id, true);
  });
}

if (cartItems) {
  cartItems.addEventListener('click', (e) => {
    const minus = e.target.closest('.qty-minus');
    const plus = e.target.closest('.qty-plus');
    const remove = e.target.closest('.cart-item__remove');
    if (minus) updateQty(minus.dataset.id, -1);
    if (plus) updateQty(plus.dataset.id, 1);
    if (remove) removeFromCart(remove.dataset.id);
  });
}

$$('.payment-card').forEach((card) => {
  card.addEventListener('click', () => {
    $$('.payment-card').forEach((c) => c.classList.remove('payment-card--active'));
    card.classList.add('payment-card--active');
    const radio = card.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
    updatePaymentDetails();
  });
});

if (cartBtn) cartBtn.addEventListener('click', openCart);
if (cartClose) cartClose.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
if (cartCheckout) cartCheckout.addEventListener('click', openCheckout);
if (cartClear) cartClear.addEventListener('click', () => {
  clearCart();
  showToast('Cart cleared');
});

if (cartShopBtn) {
  cartShopBtn.addEventListener('click', closeCart);
}

if (checkoutBack) checkoutBack.addEventListener('click', goCheckoutBack);
if (checkoutClose) checkoutClose.addEventListener('click', closeCheckout);
if (checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckout);
if (toPaymentBtn) toPaymentBtn.addEventListener('click', goToPayment);
if (toConfirmBtn) toConfirmBtn.addEventListener('click', goToConfirm);
if (placeOrderBtn) placeOrderBtn.addEventListener('click', placeOrder);
if (successDone) successDone.addEventListener('click', closeSuccess);
if (successOverlay) successOverlay.addEventListener('click', closeSuccess);

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (successModal && successModal.classList.contains('open')) closeSuccess();
  else if (checkoutModal && checkoutModal.classList.contains('open')) closeCheckout();
  else if (cartSidebar && cartSidebar.classList.contains('open')) closeCart();
});

/* ===== Header Scroll ===== */
const header = $('#header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

/* ===== Mobile Menu ===== */
const menuToggle = $('#menuToggle');
const nav = $('#nav');
menuToggle.addEventListener('click', () => {
  menuToggle.classList.toggle('active');
  nav.classList.toggle('open');
});
$$('.nav__link').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.classList.remove('active');
    nav.classList.remove('open');
  });
});

/* ===== FAQ ===== */
$$('.accordion__trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const item = trigger.parentElement;
    const isActive = item.classList.contains('active');

    $$('.accordion__item').forEach((i) => {
      i.classList.remove('active');
      i.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
      i.querySelector('.accordion__content').style.maxHeight = null;
    });

    if (!isActive) {
      item.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
      const content = item.querySelector('.accordion__content');
      content.style.maxHeight = content.scrollHeight + 'px';
    }
  });
});

/* ===== Scroll Reveal ===== */
function observeReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach((el) => observer.observe(el));
}

/* ===== Active Nav ===== */
const sections = $$('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 120) {
      current = section.getAttribute('id');
    }
  });
  $$('.nav__link').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
});

/* ===== Init ===== */
function initApp() {
  renderProducts();
  updateCartUI();
  updatePaymentDetails();
  observeReveals();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
