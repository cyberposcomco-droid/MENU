const ADMIN_PASSWORD = "123456";

// Configuración por defecto
let config = {
    restaurantName: "Delifood",
    whatsappNumber: "573004854355",
    primaryColor: "#ff6b35",
    heroTitle: "Bienvenido a Delifood",
    heroSubtitle: "Los mejores sabores a domicilio",
    headerImageBase64: null
};

// Sistema de usuarios y roles
let users = [
    { 
        id: 1, 
        username: "admin", 
        password: "123456", 
        role: "admin", 
        name: "Administrador",
        active: true 
    },
    { 
        id: 2, 
        username: "empleado1", 
        password: "emp123", 
        role: "editor", 
        name: "Empleado Gestión",
        active: true 
    }
];

let currentUser = null;
let currentMenu = {};
let editingProduct = null;
let editingCategory = null;
let editingUser = null;

// Cargar usuarios desde localStorage
function loadUsers() {
    const savedUsers = localStorage.getItem('delifood_users');
    if (savedUsers) {
        try {
            users = JSON.parse(savedUsers);
        } catch (e) {
            console.error('Error loading users:', e);
        }
    }
}

// Guardar usuarios en localStorage
function saveUsers() {
    localStorage.setItem('delifood_users', JSON.stringify(users));
}

// Autenticación mejorada
function authenticateUser(username, password) {
    return users.find(user => 
        user.username === username && 
        user.password === password && 
        user.active === true
    );
}

// Funciones de autenticación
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
    const usernameInput = document.getElementById('admin-username');
    const errorMessage = document.getElementById('error-message');
    const loginForm = document.getElementById('login-form');
    const configSection = document.getElementById('config-section');
    
    if (!passwordInput || !errorMessage || !loginForm || !configSection) {
        console.error('Elementos del DOM no encontrados');
        return;
    }
    
    const username = usernameInput ? usernameInput.value.trim() : 'admin';
    const password = passwordInput.value.trim();
    
    // Si no hay campo username o está vacío, usar autenticación legacy
    if ((!usernameInput || !username) && password === ADMIN_PASSWORD) {
        currentUser = { username: 'admin', role: 'admin', name: 'Administrador' };
    } else {
        currentUser = authenticateUser(username, password);
    }
    
    if (currentUser) {
        loginForm.style.display = 'none';
        configSection.classList.add('active');
        loadConfig();
        loadMenuData();
        setupUIBasedOnRole();
        
        passwordInput.value = '';
        if (usernameInput) usernameInput.value = '';
        errorMessage.style.display = 'none';
    } else {
        errorMessage.textContent = 'Usuario o contraseña incorrectos';
        errorMessage.style.display = 'block';
        passwordInput.value = '';
        if (usernameInput) {
            usernameInput.value = '';
            usernameInput.focus();
        } else {
            passwordInput.focus();
        }
        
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
    const usernameInput = document.getElementById('admin-username');
    const errorMessage = document.getElementById('error-message');
    
    if (loginForm) loginForm.style.display = 'block';
    if (configSection) configSection.classList.remove('active');
    if (passwordInput) {
        passwordInput.value = '';
        passwordInput.focus();
    }
    if (usernameInput) usernameInput.value = '';
    if (errorMessage) errorMessage.style.display = 'none';
    
    currentUser = null;
}

// Configurar UI según el rol del usuario
function setupUIBasedOnRole() {
    const restaurantConfigTab = document.querySelector('.tab-btn[onclick*="restaurant-config"]');
    const userManagementTab = document.getElementById('user-management-tab');
    
    if (currentUser.role === 'admin') {
        // Administrador: acceso total
        if (restaurantConfigTab) restaurantConfigTab.style.display = 'block';
        if (userManagementTab) userManagementTab.style.display = 'block';
    } else if (currentUser.role === 'editor') {
        // Editor: solo gestión de menú
        if (restaurantConfigTab) restaurantConfigTab.style.display = 'none';
        if (userManagementTab) userManagementTab.style.display = 'none';
        
        // Forzar tab de gestión de menú
        showTab('menu-management', document.querySelector('.tab-btn[onclick*="menu-management"]'));
    }
    
    // Mostrar nombre del usuario logueado
    updateUserDisplay();
}

// Actualizar display del usuario
function updateUserDisplay() {
    const userDisplay = document.getElementById('current-user-display');
    if (userDisplay && currentUser) {
        userDisplay.innerHTML = `👤 ${currentUser.name} (${currentUser.role === 'admin' ? 'Administrador' : 'Editor'})`;
    }
}

// Funciones de configuración del restaurante
function loadConfig() {
    const savedConfig = localStorage.getItem('delifood_config');
    if (savedConfig) {
        try {
            config = { ...config, ...JSON.parse(savedConfig) };
        } catch (e) {
            console.error('Error parsing saved config:', e);
        }
    }
    
    // Llenar formulario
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
    if (headerPreview && config.headerImageBase64) {
        headerPreview.src = config.headerImageBase64;
        headerPreview.style.display = 'block';
    }
}

function saveRestaurantConfig() {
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
        headerImageBase64: config.headerImageBase64
    };

    config = { ...config, ...newConfig };
    
    try {
        localStorage.setItem('delifood_config', JSON.stringify(config));
        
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
    } catch (e) {
        console.error('Error saving config:', e);
        alert('Error al guardar la configuración');
    }
}

// Funciones de gestión del menú
function loadMenuData() {
    try {
        const savedMenu = localStorage.getItem('delifood_menu');
        if (savedMenu) {
            currentMenu = JSON.parse(savedMenu);
        } else {
            // Usar menú por defecto si no hay uno guardado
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
                    }
                ]
            };
            currentMenu = DEFAULT_MENU;
            saveMenuData();
        }
        renderMenuManagement();
    } catch (e) {
        console.error('Error loading menu:', e);
        currentMenu = {};
    }
}

function saveMenuData() {
    try {
        localStorage.setItem('delifood_menu', JSON.stringify(currentMenu));
        console.log('Menú guardado exitosamente');
    } catch (e) {
        console.error('Error saving menu:', e);
        alert('Error al guardar el menú');
    }
}

function renderMenuManagement() {
    const container = document.getElementById('menu-categories');
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let categoryName in currentMenu) {
        const categorySection = document.createElement('div');
        categorySection.className = 'menu-section';
        
        // Header de categoría
        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'category-header';
        categoryHeader.innerHTML = `
            <span class="category-name">${categoryName}</span>
            <div>
                <button class="btn-small btn-add" onclick="addProduct('${categoryName}')">➕ Producto</button>
                <button class="btn-small btn-edit" onclick="editCategory('${categoryName}')">✏️ Editar</button>
                <button class="btn-small btn-delete" onclick="deleteCategory('${categoryName}')">🗑️ Eliminar</button>
            </div>
        `;
        categorySection.appendChild(categoryHeader);
        
        // Grid de productos
        const productGrid = document.createElement('div');
        productGrid.className = 'product-grid';
        
        currentMenu[categoryName].forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = `product-card ${!product.stock ? 'out-of-stock' : ''}`;
            
            const imageSource = product.imageBase64 || product.img || '';
            
            productCard.innerHTML = `
                <div class="visibility-toggle">
                    <input type="checkbox" ${product.visible ? 'checked' : ''} 
                           onchange="toggleProductVisibility('${categoryName}', '${product.id}')">
                </div>
                
                ${imageSource ? `<img src="${imageSource}" alt="${product.name}" class="product-image-preview">` : '<div class="product-image-preview" style="background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 24px;">' + product.icon + '</div>'}
                
                <h4>${product.icon} ${product.name}</h4>
                <p>$${product.price.toLocaleString()}</p>
                <p style="font-size: 12px; color: #666; margin: 5px 0;">${product.description}</p>
                
                <div style="margin-top: 10px;">
                    <span style="font-size: 12px; padding: 2px 6px; border-radius: 3px; ${product.visible ? 'background: #d4edda; color: #155724;' : 'background: #f8d7da; color: #721c24;'}">${product.visible ? '👁️ Visible' : '🚫 Oculto'}</span>
                    <span style="font-size: 12px; padding: 2px 6px; border-radius: 3px; margin-left: 5px; ${product.stock ? 'background: #d1ecf1; color: #0c5460;' : 'background: #f5c6cb; color: #721c24;'}">${product.stock ? '📦 Stock' : '❌ Agotado'}</span>
                </div>
                
                <div style="margin-top: 10px;">
                    <button class="btn-small btn-edit" onclick="editProduct('${categoryName}', '${product.id}')">✏️ Editar</button>
                    <button class="btn-small btn-delete" onclick="deleteProduct('${categoryName}', '${product.id}')">🗑️ Eliminar</button>
                    <button class="btn-small ${product.stock ? 'btn-delete' : 'btn-add'}" onclick="toggleProductStock('${categoryName}', '${product.id}')">${product.stock ? '❌ Agotar' : '✅ Reponer'}</button>
                </div>
            `;
            
            productGrid.appendChild(productCard);
        });
        
        categorySection.appendChild(productGrid);
        container.appendChild(categorySection);
    }
}

// Funciones para manejar tabs
function showTab(tabName, element) {
    // Ocultar todos los tabs
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Ocultar todos los botones activos
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));
    
    // Mostrar tab seleccionado
    document.getElementById(tabName).classList.add('active');
    
    // Activar botón correspondiente
    element.classList.add('active');
    
    // Si es tab de usuarios, renderizar lista
    if (tabName === 'user-management') {
        renderUsersList();
    }
}

// Funciones CRUD para categorías
function addCategory() {
    editingCategory = null;
    document.getElementById('category-modal-title').textContent = 'Agregar Categoría';
    document.getElementById('category-name').value = '';
    document.getElementById('category-old-name').value = '';
    document.getElementById('category-modal').style.display = 'flex';
}

function editCategory(categoryName) {
    editingCategory = categoryName;
    document.getElementById('category-modal-title').textContent = 'Editar Categoría';
    document.getElementById('category-name').value = categoryName;
    document.getElementById('category-old-name').value = categoryName;
    document.getElementById('category-modal').style.display = 'flex';
}

function deleteCategory(categoryName) {
    if (confirm(`¿Estás seguro de eliminar la categoría "${categoryName}" y todos sus productos?`)) {
        delete currentMenu[categoryName];
        saveMenuData();
        renderMenuManagement();
    }
}

// Funciones CRUD para productos
function addProduct(categoryName) {
    editingProduct = null;
    document.getElementById('modal-title').textContent = 'Agregar Producto';
    document.getElementById('product-form').reset();
    document.getElementById('product-category').value = categoryName;
    document.getElementById('product-visible').checked = true;
    document.getElementById('product-stock').checked = true;
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('product-modal').style.display = 'flex';
}

function editProduct(categoryName, productId) {
    const product = currentMenu[categoryName].find(p => p.id === productId);
    if (!product) return;
    
    editingProduct = { categoryName, productId };
    document.getElementById('modal-title').textContent = 'Editar Producto';
    
    document.getElementById('product-id').value = productId;
    document.getElementById('product-category').value = categoryName;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-icon').value = product.icon;
    document.getElementById('product-visible').checked = product.visible;
    document.getElementById('product-stock').checked = product.stock;
    
    // Mostrar imagen actual
    const preview = document.getElementById('imagePreview');
    if (product.imageBase64 || product.img) {
        preview.src = product.imageBase64 || product.img;
        preview.style.display = 'block';
    } else {
        preview.style.display = 'none';
    }
    
    document.getElementById('product-modal').style.display = 'flex';
}

function deleteProduct(categoryName, productId) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
        currentMenu[categoryName] = currentMenu[categoryName].filter(p => p.id !== productId);
        saveMenuData();
        renderMenuManagement();
    }
}

function toggleProductVisibility(categoryName, productId) {
    const product = currentMenu[categoryName].find(p => p.id === productId);
    if (product) {
        product.visible = !product.visible;
        saveMenuData();
        renderMenuManagement();
    }
}

function toggleProductStock(categoryName, productId) {
    const product = currentMenu[categoryName].find(p => p.id === productId);
    if (product) {
        product.stock = !product.stock;
        saveMenuData();
        renderMenuManagement();
    }
}

// Funciones de gestión de usuarios
function renderUsersList() {
    const usersList = document.getElementById('users-list');
    if (!usersList) return;
    
    usersList.innerHTML = '';
    
    users.forEach(user => {
        const userCard = document.createElement('div');
        userCard.className = 'user-card';
        userCard.innerHTML = `
            <div class="user-info">
                <h4>${user.name}</h4>
                <small>Usuario: ${user.username} | Rol: ${user.role === 'admin' ? 'Administrador' : 'Editor'}</small><br>
                <span class="user-status ${user.active ? 'active' : 'inactive'}">
                    ${user.active ? '✅ Activo' : '❌ Inactivo'}
                </span>
            </div>
            <div>
                <button class="btn-small btn-edit" onclick="editUser(${user.id})">✏️ Editar</button>
                <button class="btn-small ${user.active ? 'btn-delete' : 'btn-add'}" 
                        onclick="toggleUserStatus(${user.id})">
                    ${user.active ? '❌ Desactivar' : '✅ Activar'}
                </button>
            </div>
        `;
        usersList.appendChild(userCard);
    });
}

function addNewUser() {
    editingUser = null;
    document.getElementById('user-modal-title').textContent = 'Agregar Usuario';
    document.getElementById('user-form').reset();
    document.getElementById('user-modal').style.display = 'flex';
}

function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    editingUser = userId;
    document.getElementById('user-modal-title').textContent = 'Editar Usuario';
    document.getElementById('user-id').value = userId;
    document.getElementById('user-name').value = user.name;
    document.getElementById('user-username').value = user.username;
    document.getElementById('user-password').value = user.password;
    document.getElementById('user-role').value = user.role;
    document.getElementById('user-modal').style.display = 'flex';
}

function toggleUserStatus(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        user.active = !user.active;
        saveUsers();
        renderUsersList();
    }
}

// Configurar subida de imagen de header
function setupHeaderImageUpload() {
    const headerFileInput = document.getElementById('headerImageUpload');
    const headerPreview = document.getElementById('headerImagePreview');
    
    if (!headerFileInput || !headerPreview) return;
    
    headerFileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            
            if (!file.type.startsWith('image/')) {
                alert('Por favor selecciona solo archivos de imagen.');
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen es muy grande. Por favor usa una imagen menor a 5MB.');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                config.headerImageBase64 = e.target.result;
                headerPreview.src = e.target.result;
                headerPreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
}

function removeHeaderImage() {
    config.headerImageBase64 = null;
    const headerPreview = document.getElementById('headerImagePreview');
    if (headerPreview) {
        headerPreview.style.display = 'none';
        headerPreview.src = '';
    }
    document.getElementById('headerImageUpload').value = '';
}

// Funciones para manejo de imágenes
function setupImageUpload() {
    const uploadArea = document.querySelector('.image-upload-area');
    const fileInput = document.getElementById('imageUpload');
    const preview = document.getElementById('imagePreview');
    
    if (!uploadArea || !fileInput || !preview) return;
    
    // Click para seleccionar archivo
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageFile(files[0]);
        }
    });
    
    // Cambio en input file
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageFile(e.target.files[0]);
        }
    });
    
    function handleImageFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Por favor selecciona solo archivos de imagen.');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB límite
            alert('La imagen es muy grande. Por favor usa una imagen menor a 5MB.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// Event listeners para formularios
function setupEventListeners() {
    // Formulario de categoría
    document.getElementById('category-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const categoryName = document.getElementById('category-name').value.trim();
        const oldName = document.getElementById('category-old-name').value;
        
        if (!categoryName) {
            alert('Por favor ingresa un nombre para la categoría.');
            return;
        }
        
        if (editingCategory) {
            // Editar categoría existente
            if (oldName !== categoryName) {
                currentMenu[categoryName] = currentMenu[oldName];
                delete currentMenu[oldName];
            }
        } else {
            // Agregar nueva categoría
            if (currentMenu[categoryName]) {
                alert('Ya existe una categoría con ese nombre.');
                return;
            }
            currentMenu[categoryName] = [];
        }
        
        saveMenuData();
        renderMenuManagement();
        document.getElementById('category-modal').style.display = 'none';
    });
    
    // Formulario de producto
    document.getElementById('product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const categoryName = document.getElementById('product-category').value;
        const productName = document.getElementById('product-name').value.trim();
        const productPrice = parseInt(document.getElementById('product-price').value);
        const productDescription = document.getElementById('product-description').value.trim();
        const productIcon = document.getElementById('product-icon').value.trim();
        const productVisible = document.getElementById('product-visible').checked;
        const productStock = document.getElementById('product-stock').checked;
        const preview = document.getElementById('imagePreview');
        
        if (!productName || !productPrice) {
            alert('Por favor completa los campos obligatorios.');
            return;
        }
        
        const productData = {
            name: productName,
            price: productPrice,
            description: productDescription,
            icon: productIcon || '🍽️',
            visible: productVisible,
            stock: productStock,
            imageBase64: preview.style.display !== 'none' ? preview.src : null
        };
        
        if (editingProduct) {
            // Editar producto existente
            const productIndex = currentMenu[categoryName].findIndex(p => p.id === editingProduct.productId);
            if (productIndex !== -1) {
                currentMenu[categoryName][productIndex] = {
                    ...currentMenu[categoryName][productIndex],
                    ...productData
                };
            }
        } else {
            // Agregar nuevo producto
            const newId = 'prod_' + Date.now();
            productData.id = newId;
            currentMenu[categoryName].push(productData);
        }
        
        saveMenuData();
        renderMenuManagement();
        document.getElementById('product-modal').style.display = 'none';
    });
    
    // Formulario de usuario
    document.getElementById('user-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const userName = document.getElementById('user-name').value.trim();
        const userUsername = document.getElementById('user-username').value.trim();
        const userPassword = document.getElementById('user-password').value.trim();
        const userRole = document.getElementById('user-role').value;
        
        if (!userName || !userUsername || !userPassword) {
            alert('Por favor completa todos los campos.');
            return;
        }
        
        // Verificar si el username ya existe (excepto si estamos editando el mismo usuario)
        const existingUser = users.find(u => u.username === userUsername && u.id !== editingUser);
        if (existingUser) {
            alert('Ya existe un usuario con ese nombre de usuario.');
            return;
        }
        
        const userData = {
            name: userName,
            username: userUsername,
            password: userPassword,
            role: userRole,
            active: true
        };
        
        if (editingUser) {
            // Editar usuario existente
            const userIndex = users.findIndex(u => u.id === editingUser);
            if (userIndex !== -1) {
                users[userIndex] = { ...users[userIndex], ...userData };
            }
        } else {
            // Agregar nuevo usuario
            userData.id = Date.now();
            users.push(userData);
        }
        
        saveUsers();
        renderUsersList();
        document.getElementById('user-modal').style.display = 'none';
    });
    
    // Cerrar modales
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });
    
    // Cerrar modal al hacer clic fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

function previewSite() {
    const baseUrl = window.location.origin + window.location.pathname.replace('/admin.html', '/').replace('/admin', '/');
    window.open(baseUrl, '_blank');
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing admin panel...');
    
    // Cargar usuarios
    loadUsers();
    
    // Setup password input
    const passwordInput = document.getElementById('admin-password');
    if (passwordInput) {
        passwordInput.focus();
        passwordInput.addEventListener('keyup', handlePasswordKeyup);
    }
    
    // Setup buttons
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', login);
    }
    
    // Setup image upload and form listeners
    setupImageUpload();
    setupHeaderImageUpload();
    setupEventListeners();
});
