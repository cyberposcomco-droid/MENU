const ADMIN_PASSWORD = "123456";

// Configuración del repositorio GitHub - DEBES MODIFICAR ESTOS VALORES
const GITHUB_CONFIG = {
  owner: 'cyberposcomco-droid', // CAMBIAR por tu usuario GitHub
  repo: 'MENU', // CAMBIAR por el nombre de tu repositorio
  token: '', // DEJAR VACÍO - Se pedirá al usuario
  branch: 'main' // o 'master' según tu repositorio
};

// Configuración por defecto
let config = {
  restaurantName: "Delifood",
  whatsappNumber: "573004854355",
  primaryColor: "#ff6b35",
  heroTitle: "Bienvenido a Delifood",
  heroSubtitle: "Los mejores sabores a domicilio",
  headerImageUrl: null
};

let currentUser = null;
let currentMenu = {};
let editingProduct = null;
let editingCategory = null;

// Funciones de autenticación (mantienen la lógica original)
function handlePasswordKeyup(event) {
  if (event.key === 'Enter') {
    login();
  }
  const errorMessage = document.getElementById('error-message');
  if (errorMessage) {
    errorMessage.style.display = 'none';
  }
}

function login() {
  const passwordInput = document.getElementById('admin-password');
  const errorMessage = document.getElementById('error-message');
  const loginForm = document.getElementById('login-form');
  const configSection = document.getElementById('config-section');
  
  if (!passwordInput || !errorMessage || !loginForm || !configSection) {
    console.error('Elementos del DOM no encontrados');
    return;
  }
  
  const password = passwordInput.value.trim();
  
  if (password === ADMIN_PASSWORD) {
    currentUser = { username: 'admin', role: 'admin', name: 'Administrador' };
    
    loginForm.style.display = 'none';
    configSection.classList.add('active');
    
    loadConfig();
    loadMenuData();
    
    passwordInput.value = '';
    errorMessage.style.display = 'none';
  } else {
    errorMessage.textContent = 'Contraseña incorrecta. Intenta con: 123456';
    errorMessage.style.display = 'block';
    passwordInput.value = '';
    passwordInput.focus();
    
    setTimeout(() => {
      if (errorMessage) {
        errorMessage.style.display = 'none';
      }
    }, 4000);
  }
}

function logout() {
  const loginForm = document.getElementById('login-form');
  const configSection = document.getElementById('config-section');
  const passwordInput = document.getElementById('admin-password');
  
  if (loginForm) loginForm.style.display = 'block';
  if (configSection) configSection.classList.remove('active');
  if (passwordInput) {
    passwordInput.value = '';
    passwordInput.focus();
  }
  
  currentUser = null;
}

// NUEVO: Funciones para GitHub API
function getGitHubToken() {
  let token = GITHUB_CONFIG.token;
  if (!token) {
    token = prompt('Ingresa tu GitHub Personal Access Token:');
    if (!token) {
      alert('Se requiere un token para guardar cambios');
      return null;
    }
  }
  return token;
}

async function uploadFileToGitHub(filename, content, message) {
  const token = getGitHubToken();
  if (!token) return false;
  
  try {
    // Primero obtener el SHA del archivo si existe
    let sha = null;
    try {
      const getResponse = await fetch(`https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${filename}`, {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      if (getResponse.ok) {
        const data = await getResponse.json();
        sha = data.sha;
      }
    } catch (e) {
      // El archivo no existe, está bien
    }
    
    // Subir o actualizar el archivo
    const uploadData = {
      message: message,
      content: btoa(content), // Codificar en base64
      branch: GITHUB_CONFIG.branch
    };
    
    if (sha) {
      uploadData.sha = sha; // Si existe, incluir SHA para actualizar
    }
    
    const response = await fetch(`https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${filename}`, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(uploadData)
    });
    
    return response.ok;
  } catch (error) {
    console.error('Error uploading to GitHub:', error);
    return false;
  }
}

async function uploadImageToGitHub(file, filename) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async function(e) {
      const base64Content = e.target.result.split(',')[1]; // Remover el prefijo data:image...
      
      const success = await uploadFileToGitHub(
        `images/${filename}`, 
        atob(base64Content), // Decodificar para subirlo como binario
        `Agregar imagen: ${filename}`
      );
      
      resolve(success);
    };
    reader.readAsDataURL(file);
  });
}

// NUEVO: Cargar configuración desde GitHub Pages
async function loadConfig() {
  try {
    const response = await fetch('../config.json?' + Date.now());
    if (response.ok) {
      const webConfig = await response.json();
      config = { ...config, ...webConfig };
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
  
  // Llenar formulario con valores actuales
  const restaurantNameInput = document.getElementById('restaurant-name');
  const whatsappNumberInput = document.getElementById('whatsapp-number');
  const primaryColorInput = document.getElementById('primary-color');
  const heroTitleInput = document.getElementById('hero-title');
  const heroSubtitleInput = document.getElementById('hero-subtitle');
  
  if (restaurantNameInput) restaurantNameInput.value = config.restaurantName;
  if (whatsappNumberInput) whatsappNumberInput.value = config.whatsappNumber;
  if (primaryColorInput) primaryColorInput.value = config.primaryColor;
  if (heroTitleInput) heroTitleInput.value = config.heroTitle;
  if (heroSubtitleInput) heroSubtitleInput.value = config.heroSubtitle;
  
  // Cargar imagen del header si existe
  const headerPreview = document.getElementById('headerImagePreview');
  if (headerPreview && config.headerImageUrl) {
    headerPreview.src = config.headerImageUrl;
    headerPreview.style.display = 'block';
  }
}

// NUEVO: Guardar configuración en GitHub
async function saveRestaurantConfig() {
  const restaurantNameInput = document.getElementById('restaurant-name');
  const whatsappNumberInput = document.getElementById('whatsapp-number');
  const primaryColorInput = document.getElementById('primary-color');
  const heroTitleInput = document.getElementById('hero-title');
  const heroSubtitleInput = document.getElementById('hero-subtitle');
  
  const newConfig = {
    restaurantName: restaurantNameInput?.value || config.restaurantName,
    whatsappNumber: whatsappNumberInput?.value || config.whatsappNumber,
    primaryColor: primaryColorInput?.value || config.primaryColor,
    heroTitle: heroTitleInput?.value || config.heroTitle,
    heroSubtitle: heroSubtitleInput?.value || config.heroSubtitle,
    headerImageUrl: config.headerImageUrl
  };
  
  config = { ...config, ...newConfig };
  
  try {
    const success = await uploadFileToGitHub(
      'config.json',
      JSON.stringify(config, null, 2),
      'Actualizar configuración del restaurante'
    );
    
    if (success) {
      // Mostrar feedback
      const saveBtn = document.querySelector('.save-btn');
      if (saveBtn) {
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '✅ ¡Guardado Exitosamente!';
        saveBtn.style.background = '#27ae60';
        
        setTimeout(() => {
          saveBtn.textContent = originalText;
          saveBtn.style.background = '';
        }, 3000);
      }
    } else {
      alert('Error al guardar la configuración en GitHub');
    }
  } catch (e) {
    console.error('Error saving config:', e);
    alert('Error al guardar la configuración');
  }
}

// NUEVO: Cargar menú desde GitHub Pages
async function loadMenuData() {
  try {
    const response = await fetch('../menu.json?' + Date.now());
    if (response.ok) {
      currentMenu = await response.json();
    } else {
      // Usar menú por defecto si no hay uno guardado
      currentMenu = {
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
      await saveMenuData();
    }
    renderMenuManagement();
  } catch (e) {
    console.error('Error loading menu:', e);
    currentMenu = {};
  }
}

// NUEVO: Guardar menú en GitHub
async function saveMenuData() {
  try {
    const success = await uploadFileToGitHub(
      'menu.json',
      JSON.stringify(currentMenu, null, 2),
      'Actualizar menú del restaurante'
    );
    
    if (success) {
      console.log('Menú guardado exitosamente en GitHub');
      return true;
    } else {
      alert('Error al guardar el menú en GitHub');
      return false;
    }
  } catch (e) {
    console.error('Error saving menu:', e);
    alert('Error al guardar el menú');
    return false;
  }
}

// NUEVO: Manejar subida de imagen de banner
async function handleBannerUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    alert('Por favor selecciona un archivo de imagen');
    return;
  }
  
  const filename = `banner-${Date.now()}.${file.name.split('.').pop()}`;
  
  try {
    const success = await uploadImageToGitHub(file, filename);
    if (success) {
      config.headerImageUrl = `images/${filename}`;
      
      const headerPreview = document.getElementById('headerImagePreview');
      if (headerPreview) {
        headerPreview.src = config.headerImageUrl;
        headerPreview.style.display = 'block';
      }
      
      alert('Imagen subida exitosamente. Recuerda guardar la configuración.');
    } else {
      alert('Error al subir la imagen');
    }
  } catch (error) {
    console.error('Error uploading banner:', error);
    alert('Error al procesar la imagen');
  }
}

// NUEVO: Manejar subida de imagen de producto
async function handleProductImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    alert('Por favor selecciona un archivo de imagen');
    return;
  }
  
  const filename = `product-${Date.now()}.${file.name.split('.').pop()}`;
  
  try {
    const success = await uploadImageToGitHub(file, filename);
    if (success) {
      const preview = document.getElementById('product-image-preview');
      const input = document.getElementById('product-img');
      
      if (preview) {
        preview.src = `images/${filename}`;
        preview.style.display = 'block';
      }
      
      if (input) {
        input.value = `images/${filename}`;
      }
      
      alert('Imagen subida exitosamente');
    } else {
      alert('Error al subir la imagen');
    }
  } catch (error) {
    console.error('Error uploading product image:', error);
    alert('Error al procesar la imagen');
  }
}

// Renderizar gestión de menú (mantiene lógica original pero adaptada)
function renderMenuManagement() {
  const container = document.getElementById('menu-categories');
  if (!container) return;
  
  container.innerHTML = '';
  
  for (let categoryName in currentMenu) {
    const categorySection = document.createElement('div');
    categorySection.className = 'menu-section';
    
    const categoryHeader = document.createElement('div');
    categoryHeader.className = 'category-header';
    categoryHeader.innerHTML = `
      <h3>${categoryName}</h3>
      <button onclick="addProduct('${categoryName}')" class="add-product-btn">➕ Agregar Producto</button>
    `;
    categorySection.appendChild(categoryHeader);
    
    const productsList = document.createElement('div');
    productsList.className = 'products-list';
    
    currentMenu[categoryName].forEach(product => {
      const productCard = document.createElement('div');
      productCard.className = 'product-card';
      productCard.innerHTML = `
        <img src="${product.img}" alt="${product.name}" class="product-image-preview">
        <div class="product-info">
          <h4>${product.name}</h4>
          <p>$${product.price.toLocaleString()}</p>
          <p class="product-description">${product.description}</p>
          <div class="product-actions">
            <button onclick="editProduct('${categoryName}', '${product.id}')" class="edit-btn">✏️ Editar</button>
            <button onclick="deleteProduct('${categoryName}', '${product.id}')" class="delete-btn">🗑️ Eliminar</button>
          </div>
        </div>
      `;
      productsList.appendChild(productCard);
    });
    
    categorySection.appendChild(productsList);
    container.appendChild(categorySection);
  }
}

function addProduct(category) {
  // Mostrar modal para agregar producto
  document.getElementById('product-modal').style.display = 'block';
  document.getElementById('modal-title').textContent = 'Agregar Producto';
  
  // Limpiar formulario
  document.getElementById('product-form').reset();
  document.getElementById('product-category').value = category;
  document.getElementById('product-id').value = '';
  
  editingProduct = null;
}

function editProduct(category, productId) {
  const product = currentMenu[category].find(p => p.id === productId);
  if (!product) return;
  
  // Mostrar modal para editar producto
  document.getElementById('product-modal').style.display = 'block';
  document.getElementById('modal-title').textContent = 'Editar Producto';
  
  // Llenar formulario con datos del producto
  document.getElementById('product-name').value = product.name;
  document.getElementById('product-price').value = product.price;
  document.getElementById('product-description').value = product.description;
  document.getElementById('product-category').value = category;
  document.getElementById('product-img').value = product.img;
  document.getElementById('product-icon').value = product.icon;
  document.getElementById('product-id').value = product.id;
  
  // Mostrar preview de imagen
  const preview = document.getElementById('product-image-preview');
  if (preview) {
    preview.src = product.img;
    preview.style.display = 'block';
  }
  
  editingProduct = { category, productId };
}

async function saveProduct() {
  const form = document.getElementById('product-form');
  const formData = new FormData(form);
  
  const productData = {
    id: formData.get('product-id') || `${formData.get('product-category').toLowerCase().slice(0,3)}_${Date.now()}`,
    name: formData.get('product-name'),
    price: parseInt(formData.get('product-price')),
    description: formData.get('product-description'),
    img: formData.get('product-img'),
    icon: formData.get('product-icon'),
    visible: true,
    stock: true
  };
  
  const category = formData.get('product-category');
  
  if (!currentMenu[category]) {
    currentMenu[category] = [];
  }
  
  if (editingProduct) {
    // Editar producto existente
    const index = currentMenu[editingProduct.category].findIndex(p => p.id === editingProduct.productId);
    if (index !== -1) {
      currentMenu[editingProduct.category][index] = productData;
    }
  } else {
    // Agregar nuevo producto
    currentMenu[category].push(productData);
  }
  
  const success = await saveMenuData();
  if (success) {
    renderMenuManagement();
    closeProductModal();
    alert('Producto guardado exitosamente');
  }
}

function deleteProduct(category, productId) {
  if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
    currentMenu[category] = currentMenu[category].filter(p => p.id !== productId);
    saveMenuData().then(success => {
      if (success) {
        renderMenuManagement();
        alert('Producto eliminado exitosamente');
      }
    });
  }
}

function closeProductModal() {
  document.getElementById('product-modal').style.display = 'none';
  editingProduct = null;
}

function showTab(tabName, element) {
  // Ocultar todas las pestañas
  const tabs = document.querySelectorAll('.tab-content');
  tabs.forEach(tab => tab.style.display = 'none');
  
  // Remover clase activa de todos los botones
  const buttons = document.querySelectorAll('.tab-btn');
  buttons.forEach(btn => btn.classList.remove('active'));
  
  // Mostrar pestaña seleccionada
  const targetTab = document.getElementById(tabName);
  if (targetTab) {
    targetTab.style.display = 'block';
  }
  
  // Agregar clase activa al botón
  if (element) {
    element.classList.add('active');
  }
}

function previewSite() {
  const baseUrl = window.location.origin + window.location.pathname.replace('/admin.html', '/');
  window.open(baseUrl, '_blank');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
  const passwordInput = document.getElementById('admin-password');
  if (passwordInput) {
    passwordInput.focus();
    passwordInput.addEventListener('keyup', handlePasswordKeyup);
  }
  
  // Event listeners para subida de imágenes
  const bannerUpload = document.getElementById('banner-upload');
  if (bannerUpload) {
    bannerUpload.addEventListener('change', handleBannerUpload);
  }
  
  const productImageUpload = document.getElementById('product-image-upload');
  if (productImageUpload) {
    productImageUpload.addEventListener('change', handleProductImageUpload);
  }
});
