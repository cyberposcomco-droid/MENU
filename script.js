// Configuración por defecto
let config = {
  restaurantName: "Delifood",
  whatsappNumber: "573004854355",
  primaryColor: "#ff6b35",
  heroTitle: "Bienvenido a Delifood",
  heroSubtitle: "Los mejores sabores a domicilio",
  headerImageUrl: null
};

let cart = [];
let MENU = {}; // Se cargará dinámicamente

// Función para evitar cache de imágenes
function cacheBustImageUrl(url) {
  if (!url || url.startsWith('data:')) return url;
  const timestamp = Date.now();
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}v=${timestamp}`;
}

// NUEVO: Cargar configuración desde GitHub Pages
async function loadConfigFromWeb() {
  try {
    const response = await fetch('config.json');
    if (response.ok) {
      const webConfig = await response.json();
      config = { ...config, ...webConfig };
    } else {
      console.warn('No se pudo cargar config.json, usando configuración por defecto');
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
}

// NUEVO: Cargar menú desde GitHub Pages
async function loadMenuFromWeb() {
  try {
    const response = await fetch('menu.json');
    if (response.ok) {
      MENU = await response.json();
    } else {
      console.warn('No se pudo cargar menu.json, usando menú por defecto');
      MENU = getDefaultMenu();
    }
  } catch (error) {
    console.error('Error loading menu:', error);
    MENU = getDefaultMenu();
  }
}

function getDefaultMenu() {
  return {
    "🍔 Hamburguesas": [
      {
        id: "ham_001",
        name: "Clásica",
        price: 12000,
        img: "images/hamburguesa-clasica.jpg",
        icon: "🍔",
        description: "Jugosa carne de res, lechuga fresca, tomate y nuestra salsa especial",
        visible: true,
        stock: true
      }
    ]
  };
}

// Renderizar menú dinámico con cache busting
function renderMenu() {
  const menuDiv = document.getElementById("menu");
  if (!menuDiv) return;
  
  menuDiv.innerHTML = "";
  
  for (let category in MENU) {
    const visibleProducts = MENU[category].filter(item => 
      item.visible !== false && item.stock !== false
    );
    
    if (visibleProducts.length === 0) continue;
    
    const section = document.createElement("div");
    section.className = "category-section";
    
    const title = document.createElement("h2");
    title.className = "category-title";
    title.textContent = category;
    section.appendChild(title);
    
    const grid = document.createElement("div");
    grid.className = "items-grid";
    
    visibleProducts.forEach((item) => {
      const card = document.createElement("div");
      card.className = "item-card";
      
      let imageSource = item.img || `images/placeholder.jpg`;
      if (!imageSource.startsWith('data:')) {
        imageSource = cacheBustImageUrl(imageSource);
      }
      
      card.innerHTML = `
        <div class="item-image">
          <img src="${imageSource}" alt="${item.name}" onerror="this.src='images/placeholder.jpg'">
        </div>
        <div class="item-info">
          <h3 class="item-name">${item.name}</h3>
          <p class="item-description">${item.description}</p>
          <div class="item-footer">
            <span class="item-price">$${item.price.toLocaleString()}</span>
            <button class="add-btn" onclick="addToCart('${item.id}')">Agregar ${item.icon}</button>
          </div>
        </div>
      `;
      
      grid.appendChild(card);
    });
    
    section.appendChild(grid);
    menuDiv.appendChild(section);
  }
}

function addToCart(itemId) {
  for (let category in MENU) {
    const item = MENU[category].find(product => product.id === itemId);
    if (item) {
      cart.push({ ...item });
      updateCartDisplay();
      break;
    }
  }
}

function updateCartDisplay() {
  const cartCount = document.getElementById('cart-count');
  if (cartCount) {
    cartCount.textContent = cart.length;
    cartCount.style.display = cart.length > 0 ? 'flex' : 'none';
  }
}

function showCart() {
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.style.display = 'flex';
    renderCart();
  }
}

function closeCart() {
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.style.display = 'none';
  }
}

function renderCart() {
  const cartItems = document.getElementById('cart-items');
  if (!cartItems) return;
  
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <p>Tu carrito está vacío</p>
      </div>
    `;
    return;
  }
  
  cartItems.innerHTML = '';
  let total = 0;
  
  cart.forEach((item, index) => {
    total += item.price;
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <div class="item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${item.price.toLocaleString()}</div>
      </div>
      <button class="remove-btn" onclick="removeFromCart(${index})">×</button>
    `;
    cartItems.appendChild(cartItem);
  });
  
  const cartTotal = document.querySelector('.cart-total');
  if (cartTotal) {
    cartTotal.textContent = `Total: $${total.toLocaleString()}`;
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartDisplay();
  renderCart();
}

function continueToDelivery() {
  const deliveryForm = document.getElementById("delivery-form");
  const cartSummary = document.getElementById("cart-summary");
  if (deliveryForm) deliveryForm.style.display = "block";
  if (cartSummary) cartSummary.style.display = "none";
}

function editDeliveryInfo() {
  const deliveryForm = document.getElementById("delivery-form");
  const cartSummary = document.getElementById("cart-summary");
  if (deliveryForm) deliveryForm.style.display = "block";
  if (cartSummary) cartSummary.style.display = "none";
}

function sendWhatsAppOrder() {
  if (cart.length === 0) {
    alert("Tu carrito está vacío");
    return;
  }
  
  const name = document.getElementById("customer-name")?.value;
  const phone = document.getElementById("customer-phone")?.value;
  const address = document.getElementById("customer-address")?.value;
  const notes = document.getElementById("customer-notes")?.value;
  
  let message = `🍽️ *NUEVO PEDIDO - ${config.restaurantName}*\n\n`;
  if (name) message += `👤 *Cliente:* ${name}\n`;
  if (phone) message += `📱 *Teléfono:* ${phone}\n`;
  if (address) message += `📍 *Dirección:* ${address}\n`;
  if (notes) message += `📝 *Notas:* ${notes}\n`;
  
  message += `\n*PEDIDO:*\n`;
  let total = 0;
  cart.forEach(item => {
    message += `${item.icon} ${item.name} - $${item.price.toLocaleString()}\n`;
    total += item.price;
  });
  
  message += `\n💰 *Total: $${total.toLocaleString()}*\n\n`;
  const paymentMethod = document.getElementById("payment-method")?.value;
  if (paymentMethod) {
    message += `💳 *Método de pago:* ${paymentMethod}\n\n`;
  }
  
  message += `📱 Enviado desde ${window.location.href}`;
  const whatsappUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

function applyConfig() {
  document.documentElement.style.setProperty('--primary-color', config.primaryColor);
  
  if (config.headerImageUrl) {
    document.documentElement.style.setProperty('--header-image-url', `url(${config.headerImageUrl})`);
  }
  
  const name = document.querySelector('.restaurant-name');
  const title = document.querySelector('.hero-title');
  const subtitle = document.querySelector('.hero-subtitle');
  
  if (name) name.textContent = config.restaurantName;
  if (title) title.textContent = config.heroTitle;
  if (subtitle) subtitle.textContent = config.heroSubtitle;
  
  document.title = config.restaurantName;
}

// NUEVO: Función para recargar menú (llamada desde admin)
async function reloadMenu() {
  await loadMenuFromWeb();
  renderMenu();
}

// Inicializar - MODIFICADO para cargar desde web
document.addEventListener('DOMContentLoaded', async function() {
  await loadConfigFromWeb();
  await loadMenuFromWeb();
  applyConfig();
  renderMenu();
  
  // Modal click outside to close
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === this) closeCart();
    });
  }
});
