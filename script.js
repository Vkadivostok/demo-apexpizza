/* ==========================================================================
   INTERACTIVE JS FUNCTIONS - APEXPIZZA
   ========================================================================== */

// Database of menu items
const menuDb = {
    pepperoni: { name: "Пепперони Классик", price: 650, img: "assets/pizza_hero.png" },
    margherita: { name: "Маргарита с Базиликом", price: 490, img: "assets/pizza_margherita.png" },
    fourcheese: { name: "Четыре Сыра Классик", price: 790, img: "assets/pizza_fourcheese.png" },
    diablo: { name: "Диабло Спайси", price: 690, img: "assets/pizza_diablo.png" }
};

// State: Shopping Cart Array
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileNav();
    initCartDrawer();
    initMenuAddToCart();
    initCheckoutForm();
});

/* 1. Header Scroll effect */
function initHeaderScroll() {
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

/* 2. Mobile Nav menu */
function initMobileNav() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const menu = document.querySelector('header nav');
    const links = document.querySelectorAll('header nav a');
    
    if (!toggleBtn) return;
    
    toggleBtn.addEventListener('click', () => {
        menu.classList.toggle('active');
        toggleBtn.classList.toggle('active');
    });
    
    links.forEach(l => {
        l.addEventListener('click', () => {
            menu.classList.remove('active');
            toggleBtn.classList.remove('active');
        });
    });
}

/* 3. Cart Drawer Open/Close logic */
function initCartDrawer() {
    const cartToggle = document.querySelector('.cart-toggle-btn');
    const cartClose = document.querySelector('.cart-close-btn');
    const cartOverlay = document.querySelector('.cart-overlay');
    const cartDrawer = document.querySelector('.cart-drawer');
    
    if (!cartToggle || !cartDrawer) return;
    
    const openCart = () => {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
    };
    
    const closeCart = () => {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
    };
    
    cartToggle.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
}

/* 4. Menu Add To Cart Bindings */
function initMenuAddToCart() {
    const buyBtns = document.querySelectorAll('.menu-buy-btn');
    const cartDrawer = document.querySelector('.cart-drawer');
    const cartOverlay = document.querySelector('.cart-overlay');
    
    buyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const itemId = btn.getAttribute('data-id');
            addToCart(itemId);
            
            // Auto open cart drawer
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
        });
    });
}

function addToCart(itemId) {
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ id: itemId, qty: 1 });
    }
    
    renderCart();
}

/* 5. Render Cart Items and Calculations */
function renderCart() {
    const cartBody = document.querySelector('.cart-items-body');
    const cartBadge = document.querySelector('.cart-count');
    
    const subtotalDisplay = document.getElementById('cart-subtotal');
    const deliveryDisplay = document.getElementById('cart-delivery');
    const deliveryAlert = document.getElementById('cart-delivery-alert');
    const totalDisplay = document.getElementById('cart-total-price');
    
    const checkoutBtn = document.querySelector('.checkout-form-wrapper button[type="submit"]');
    
    if (!cartBody) return;
    
    // Clear display
    cartBody.innerHTML = '';
    
    // Count total items
    let totalItemsCount = 0;
    cart.forEach(item => totalItemsCount += item.qty);
    
    // Update Badge
    if (cartBadge) {
        cartBadge.textContent = totalItemsCount;
    }
    
    if (cart.length === 0) {
        cartBody.innerHTML = `<div class="cart-empty-message">Ваша корзина пуста.<br>Выберите пиццу из меню!</div>`;
        if (subtotalDisplay) subtotalDisplay.textContent = '0 ₽';
        if (deliveryDisplay) deliveryDisplay.textContent = '0 ₽';
        if (deliveryAlert) deliveryAlert.textContent = '';
        if (totalDisplay) totalDisplay.textContent = '0 ₽';
        
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.textContent = 'Корзина пуста';
        }
        return;
    }
    
    // Re-enable checkout button
    if (checkoutBtn) {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = 'Оформить заказ';
    }
    
    let subtotal = 0;
    
    // Render each item
    cart.forEach(item => {
        const itemInfo = menuDb[item.id];
        if (!itemInfo) return;
        
        const itemTotal = itemInfo.price * item.qty;
        subtotal += itemTotal;
        
        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item';
        cartItemEl.innerHTML = `
            <img src="${itemInfo.img}" alt="${itemInfo.name}" class="cart-item-img">
            <div class="cart-item-details">
                <div class="cart-item-name">${itemInfo.name}</div>
                <div class="cart-item-price">${itemInfo.price} ₽</div>
            </div>
            
            <div class="qty-controls">
                <button class="qty-btn minus" data-id="${item.id}">−</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn plus" data-id="${item.id}">+</button>
            </div>
            
            <button class="cart-item-delete" data-id="${item.id}" aria-label="Удалить">×</button>
        `;
        
        // Wire events inside item
        cartItemEl.querySelector('.qty-btn.plus').addEventListener('click', () => {
            item.qty++;
            renderCart();
        });
        
        cartItemEl.querySelector('.qty-btn.minus').addEventListener('click', () => {
            item.qty--;
            if (item.qty <= 0) {
                cart = cart.filter(c => c.id !== item.id);
            }
            renderCart();
        });
        
        cartItemEl.querySelector('.cart-item-delete').addEventListener('click', () => {
            cart = cart.filter(c => c.id !== item.id);
            renderCart();
        });
        
        cartBody.appendChild(cartItemEl);
    });
    
    // Delivery pricing: Free if subtotal >= 1500, else 250
    let delivery = 250;
    if (subtotal >= 1500) {
        delivery = 0;
        if (deliveryAlert) deliveryAlert.textContent = 'Поздравляем! Доставка бесплатно.';
    } else {
        const diff = 1500 - subtotal;
        if (deliveryAlert) {
            deliveryAlert.textContent = `Добавьте еще ${diff} ₽ для бесплатной доставки!`;
        }
    }
    
    const grandTotal = subtotal + delivery;
    
    // Set text displays
    if (subtotalDisplay) subtotalDisplay.textContent = subtotal.toLocaleString('ru-RU') + ' ₽';
    if (deliveryDisplay) deliveryDisplay.textContent = delivery === 0 ? 'Бесплатно' : `${delivery} ₽`;
    if (totalDisplay) totalDisplay.textContent = grandTotal.toLocaleString('ru-RU') + ' ₽';
}

/* 6. Checkout Order Form & Notification */
function initCheckoutForm() {
    const form = document.querySelector('.checkout-form-wrapper form');
    if (!form) return;
    
    const popup = document.createElement('div');
    popup.className = 'popup-notification';
    popup.innerHTML = `
        <span class="popup-icon">🍕</span>
        <div>
            <h4 style="font-weight: 700; margin-bottom: 2px; font-family: 'Outfit', sans-serif;">Заказ оформлен!</h4>
            <p style="font-size: 0.8rem; color: #f97316;">Готовим вашу пиццу. Курьер выезжает.</p>
        </div>
    `;
    document.body.appendChild(popup);
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            alert('Сначала добавьте пиццу в корзину!');
            return;
        }
        
        const name = form.querySelector('input[placeholder="Имя"]').value.trim();
        const phone = form.querySelector('input[placeholder="Телефон"]').value.trim();
        const address = form.querySelector('input[placeholder="Адрес доставки"]').value.trim();
        
        if (!name || !phone || !address) {
            alert('Пожалуйста, заполните Имя, Телефон и Адрес.');
            return;
        }
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Оформление...';
        
        setTimeout(() => {
            submitBtn.textContent = 'Принято!';
            
            // Clear cart
            cart = [];
            renderCart();
            
            // Close cart drawers if open
            document.querySelector('.cart-drawer').classList.remove('active');
            document.querySelector('.cart-overlay').classList.remove('active');
            
            form.reset();
            
            // Show popup
            popup.classList.add('active');
            
            setTimeout(() => {
                popup.classList.remove('active');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 4000);
        }, 1500);
    });
}
