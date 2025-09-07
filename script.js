// Configuración por defecto
let config = {
    restaurantName: "Delifood",
    whatsappNumber: "573004854355",
    primaryColor: "#ff6b35",
    heroTitle: "Bienvenido a Delifood",
    heroSubtitle: "Los mejores sabores a domicilio",
    headerImageBase64: null
};

// Menú por defecto (fallback)
const DEFAULT_MENU = {
    "🍔 Hamburguesas": [
        {
            id: "ham_001",
            name: "Clásica",
            price: 12000,
            img: "./img/hamburguesa-clasica.jpg",
            icon: "🍔",
            description: "Jugosa carne de res, lechuga fresca, tomate y nuestra salsa especial",
            visible: true,
            stock: true
        },
        {
            id: "ham_002",
            name: "Doble Carne",
            price: 18000,
            img: "./img/hamburguesa-doble.jpg",
            icon: "🍔",
            description: "Doble porción de carne, queso cheddar, cebolla caramelizada y tocino",
            visible: true,
            stock: true
        },
        {
            id: "ham_003",
            name: "Pollo Crispy",
            price: 15000,
            img: "./img/hamburguesa-pollo.jpg",
            icon: "🍗",
            description: "Pechuga de pollo empanizada, lechuga, tomate y salsa ranch",
            visible: true,
            stock: true
        }
    ],
    "🍕 Pizzas": [
        {
            id: "piz_001",
            name: "Margarita",
            price: 15000,
            img: "./img/pizza-margarita.jpg",
            icon: "🍕",
            description: "Salsa de tomate, mozzarella fresca, albahaca y aceite de oliva",
            visible: true,
            stock: true
        },
        {
            id: "piz_002",
            name: "Hawaiana",
            price: 17000,
            img: "./img/pizza-hawaiana.jpg",
            icon: "🍍",
            description: "Jamón, piña, mozzarella y salsa de tomate",
            visible: true,
            stock: true
        },
        {
            id: "piz_003",
            name: "Pepperoni",
            price: 19000,
            img: "./img/pizza-pepperoni.jpg",
            icon: "🍕",
            description: "Pepperoni premium, mozzarella y salsa de tomate especiada",
            visible: true,
            stock: true
        }
    ],
    "🥤 Bebidas": [
        {
            id: "beb_001",
            name: "Gaseosa",
            price: 4000,
            img: "./img/bebida-gaseosa.jpg",
            icon: "🥤",
            description: "Coca-Cola, Pepsi, Sprite o Fanta - 350ml",
            visible: true,
            stock: true
        },
        {
            id: "beb_002",
            name: "Jugo Natural",
            price: 6000,
            img: "./img/bebida-jugo.jpg",
            icon: "🧃",
            description: "Naranja, maracuyá, lulo o mango - 500ml",
            visible: true,
            stock: true
        },
        {
            id: "beb_003",
            name: "Agua",
            price: 3000,
            img: "./img/bebida-agua.jpg",
            icon: "💧",
            description: "Agua natural o con gas - 500ml",
            visible: true,
            stock: true
        }
    ],
    "🍰 Postres": [
        {
            id: "pos_001",
            name: "Brownie",
            price: 8000,
            img: "./img/postre-brownie.jpg",
            icon: "🍰",
            description: "Brownie de chocolate con helado de vainilla y salsa de caramelo",
            visible: true,
            stock: true
        },
        {
            id: "pos_002",
            name: "Cheesecake",
            price: 10000,
            img: "./img/postre-cheesecake.jpg",
            icon: "🍰",
            description: "Cheesecake de frutos rojos con base de galleta",
            visible: true,
            stock: true
        }
    ]
};

let cart = [];
let MENU = {}; // Se cargará dinámicamente

// Función para evitar cache de imágenes
function cacheBustImageUrl(url) {
    if (!url || url.startsWith('data:')) return url; // No modificar base64
    const timestamp = Date.now();
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}v=${timestamp}`;
}

// Funciones de gestión de menú
function saveMenuToStorage(menuData) {
    localStorage.setItem('delifood_menu', JSON.stringify(menuData));
}

function loadMenuFromStorage() {
    try {
        const savedMenu = localStorage.getItem('delifood_menu');
        if (savedMenu) {
            return JSON.parse(savedMenu);
        } else {
            // Si no hay menú guardado, usar el por defecto
            saveMenuToStorage(DEFAULT_MENU);
            return DEFAULT_MENU;
        }
    } catch (e) {
        console.error('Error loading menu from storage:', e);
        return DEFAULT_MENU;
    }
}

// Cargar configuración
function loadConfigFromStorage() {
    const savedConfig = localStorage.getItem('delifood_config');
    if (savedConfig) {
        try {
            config = { ...config, ...JSON.parse(savedConfig) };
        } catch (e) {
            console.error('Error loading config:', e);
        }
    }
}

// Renderizar menú dinámico con cache busting
function renderMenu() {
    const menuDiv = document.getElementById("menu");
    if (!menuDiv) return;
    
    menuDiv.innerHTML = "";

    for (let category in MENU) {
        // Solo mostrar productos visibles y en stock
        const visibleProducts = MENU[category].filter(item => 
            item.visible !== false && item.stock !== false
        );
        
        // Solo mostrar categoría si tiene productos visibles
        if (visibleProducts.length === 0) continue;

        const section = document.createElement("div");
        section.className = "category-section";

        const title = document.createElement("h2");
        title.className = "category-title";
        title.textContent = category;
        section.appendChild(title);

        const grid = document.createElement("div");
        grid.className = "items-grid";

        visibleProducts.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "item-card";
            
            // CACHE BUSTING: Aplicar timestamp a imágenes
            let imageSource = item.imageBase64 || item.img || `./img/placeholder.jpg`;
            if (!imageSource.startsWith('data:')) {
                imageSource = cacheBustImageUrl(imageSource);
            }
            
            card.innerHTML = `
                <div class="item-image">
                    <img src="${imageSource}" alt="${item.name}" 
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                         style="object-fit: cover;">
                    <div class="item-image-placeholder" style="display:none;">${item.icon}</div>
                </div>
                <div class="item-info">
                    <h3 class="item-name">${item.icon} ${item.name}</h3>
                    <p class="item-description">${item.description}</p>
                    <div class="item-footer">
                        <span class="item-price">$${item.price.toLocaleString()}</span>
                        <button class="add-btn" onclick="addToCart('${category}', '${item.id}')">
                            Agregar
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        section.appendChild(grid);
        menuDiv.appendChild(section);
    }
}

// Agregar al carrito usando ID
function addToCart(category, itemId) {
    const item = MENU[category].find(product => product.id === itemId);
    if (item && item.visible !== false && item.stock !== false) {
        cart.push(item);
        updateCartCount();
        
        // Animación
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartIcon.style.transform = 'scale(1)';
            }, 200);
        }
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const cartCount = document.getElementById("cart-count");
    if (cartCount) {
        cartCount.textContent = cart.length;
        cartCount.style.display = cart.length > 0 ? "flex" : "none";
    }
}

function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <p>Tu carrito está vacío</p>
            </div>
        `;
        cartTotal.textContent = "Total: $0";
        return;
    }

    cartItems.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML = `
            <div class="item-details">
                <div class="cart-item-name">${item.icon} ${item.name}</div>
                <div class="cart-item-price">$${item.price.toLocaleString()}</div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${index})">×</button>
        `;
        cartItems.appendChild(li);
    });

    cartTotal.textContent = `Total: $${total.toLocaleString()}`;
}

function openCart() {
    const modal = document.getElementById("cart-modal");
    if (modal) modal.style.display = "flex";
    
    const form = document.getElementById("delivery-form");
    const summary = document.getElementById("cart-summary");
    if (form) form.style.display = "block";
    if (summary) summary.style.display = "none";
}

function closeCart() {
    const modal = document.getElementById("cart-modal");
    if (modal) modal.style.display = "none";
}

function showCartSummary() {
    const name = document.getElementById("customer-name").value;
    const phone = document.getElementById("customer-phone").value;
    const address = document.getElementById("customer-address").value;
    const notes = document.getElementById("customer-notes").value;

    if (!name || !phone || !address) {
        alert("Por favor completa todos los campos obligatorios");
        return;
    }

    const deliveryInfo = document.getElementById("delivery-info");
    if (deliveryInfo) {
        deliveryInfo.innerHTML = `
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Teléfono:</strong> ${phone}</p>
            <p><strong>Dirección:</strong> ${address}</p>
            ${notes ? `<p><strong>Adicional:</strong> ${notes}</p>` : ''}
        `;
    }

    const deliveryForm = document.getElementById("delivery-form");
    const cartSummary = document.getElementById("cart-summary");
    
    if (deliveryForm) deliveryForm.style.display = "none";
    if (cartSummary) cartSummary.style.display = "block";
    renderCart();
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
    
    // Aplicar imagen del banner si existe
    if (config.headerImageBase64) {
        document.documentElement.style.setProperty('--header-image-url', `url(${config.headerImageBase64})`);
    }
    
    const name = document.querySelector('.restaurant-name');
    const title = document.querySelector('.hero-title');
    const subtitle = document.querySelector('.hero-subtitle');
    
    if (name) name.textContent = config.restaurantName;
    if (title) title.textContent = config.heroTitle;
    if (subtitle) subtitle.textContent = config.heroSubtitle;
    document.title = config.restaurantName;
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    loadConfigFromStorage();
    MENU = loadMenuFromStorage(); // Cargar menú dinámico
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

// Función para recargar menú (llamada desde admin)
function reloadMenu() {
    MENU = loadMenuFromStorage();
    renderMenu();
}
