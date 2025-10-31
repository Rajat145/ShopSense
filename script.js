// Cart state
        let cart = [];
        let products = [];
        let currentFilter = 'all';

        // Fetch products from API
        async function fetchProducts() {
            const grid = document.getElementById('productsGrid');
            
            // Show loading state
            grid.innerHTML = Array(8).fill(0).map(() => `
                <div class="product-card loading" style="height: 450px;"></div>
            `).join('');

            try {
                const response = await fetch('https://fakestoreapi.com/products');
                products = await response.json();
                displayProducts(products);
            } catch (error) {
                console.error('Error fetching products:', error);
                grid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 3rem;">⚠️ Error loading products. Please try again later.</p>';
            }
        }

        // Display products
        function displayProducts(productsToShow) {
            const grid = document.getElementById('productsGrid');
            grid.innerHTML = productsToShow.map((product, index) => `
                <div class="product-card" style="animation-delay: ${index * 0.05}s">
                    <div class="product-image-wrapper">
                        <img src="${product.image}" alt="${product.title}" class="product-image">
                        <div class="product-badge">⭐ ${product.rating.rate}</div>
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <div class="product-title">${product.title}</div>
                        <div class="product-price">${product.price.toFixed(2)}</div>
                        <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                            <span style="position: relative; z-index: 1;">🛒 Add to Cart</span>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Add to cart
        function addToCart(productId) {
            const product = products.find(p => p.id === productId);
            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ ...product, quantity: 1 });
            }

            updateCartUI();
            
            // Show feedback
            const btn = event.target;
            const originalContent = btn.innerHTML;
            btn.innerHTML = '<span style="position: relative; z-index: 1;">✓ Added!</span>';
            btn.style.background = 'linear-gradient(135deg, var(--success), #229954)';
            
            setTimeout(() => {
                btn.innerHTML = originalContent;
                btn.style.background = '';
            }, 1500);
        }

        // Update cart UI
        function updateCartUI() {
            const cartBadge = document.getElementById('cartBadge');
            const cartItems = document.getElementById('cartItems');
            const cartTotal = document.getElementById('cartTotal');

            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartBadge.textContent = totalItems;

            if (cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="empty-cart">
                        <div class="empty-cart-icon">🛍️</div>
                        <h3>Your cart is empty</h3>
                        <p>Add some amazing products to get started!</p>
                    </div>
                `;
                cartTotal.textContent = '$0.00';
                return;
            }

            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.title}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.title}</div>
                        <div class="cart-item-price">${item.price.toFixed(2)}</div>
                        <div class="cart-item-actions">
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                            <span style="font-weight: 700; min-width: 30px; text-align: center;">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                            <button class="qty-btn" onclick="removeFromCart(${item.id})" style="background: var(--error); margin-left: auto;">🗑</button>
                        </div>
                    </div>
                </div>
            `).join('');

            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = `${total.toFixed(2)}`;
        }

        // Update quantity
        function updateQuantity(productId, change) {
            const item = cart.find(item => item.id === productId);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeFromCart(productId);
                } else {
                    updateCartUI();
                }
            }
        }

        // Remove from cart
        function removeFromCart(productId) {
            cart = cart.filter(item => item.id !== productId);
            updateCartUI();
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = products.filter(product => 
                product.title.toLowerCase().includes(searchTerm) ||
                product.category.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm)
            );
            displayProducts(filtered);
        });

        // Filter functionality
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                const category = e.target.dataset.category;
                currentFilter = category;
                
                const filtered = category === 'all' 
                    ? products 
                    : products.filter(p => p.category === category);
                
                displayProducts(filtered);
            });
        });

        // Cart sidebar toggle
        document.getElementById('cartBtn').addEventListener('click', () => {
            document.getElementById('cartSidebar').classList.add('open');
        });

        document.getElementById('closeCartBtn').addEventListener('click', () => {
            document.getElementById('cartSidebar').classList.remove('open');
        });

        // Checkout
        document.getElementById('checkoutBtn').addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty! Add some products first. 🛍️');
                return;
            }
            
            document.getElementById('cartSidebar').classList.remove('open');
            document.getElementById('checkoutModal').classList.add('open');
            
            // Clear cart after checkout
            setTimeout(() => {
                cart = [];
                updateCartUI();
            }, 500);
        });

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            document.getElementById('checkoutModal').classList.remove('open');
        });

        // Login modal
        document.getElementById('loginBtn').addEventListener('click', () => {
            document.getElementById('loginModal').classList.add('open');
        });

        document.getElementById('closeLoginBtn').addEventListener('click', () => {
            document.getElementById('loginModal').classList.remove('open');
        });

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            alert('✅ Login successful! Welcome to ShopSense!');
            document.getElementById('loginModal').classList.remove('open');
        });

        // Dark mode toggle
        document.getElementById('darkModeBtn').addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            document.getElementById('darkModeBtn').textContent = isDark ? '☀️' : '🌓';
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('open');
                }
            });
        });

        // Initialize
        updateCartUI();
        fetchProducts();
    