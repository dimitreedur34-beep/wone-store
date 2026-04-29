document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const announcement = document.getElementById('announcement');
    const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
    const heroLogoBg = document.getElementById('heroLogoBg');

    // Header and Parallax Scroll Effect
    window.addEventListener('scroll', () => {
        const scrollPosition = window.scrollY;
        
        // Header Effect
        if (scrollPosition > announcement.offsetHeight) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Parallax Effect for 3D Logo Background
        if (heroLogoBg && scrollPosition < window.innerHeight) {
            // Move logo on Y axis slightly slower than scroll (0.25 modifier) to create drag.
            // Note: X translation is -20% to keep it cut by the left edge as per CSS.
            heroLogoBg.style.transform = `translate(-20%, calc(-50% + ${scrollPosition * 0.25}px))`;
        }
    });

    // Mobile Menu Toggle
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('open');
        mobileMenu.classList.toggle('active');
        
        // Prevent scrolling when menu is open
        if (mobileMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });

    // Close mobile menu when a link is clicked
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Tabs Functionality
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    if (tabBtns.length > 0) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class to current
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                document.getElementById(tabId).classList.add('active');
            });
        });
    }

    // --- Onboarding Modal Logic ---
    const onboardingModal = document.getElementById('onboardingModal');
    const onboardingForm = document.getElementById('onboardingForm');
    const phoneInput = document.getElementById('wonePhone');
    
    // UI Elements to update
    const loginLinkDesktop = document.querySelector('.nav-utilities a[href="#account"]');
    const loginLinkMobile = document.querySelector('.mobile-nav-links a[href="#account"]');

    function checkUserIdentity() {
        const userData = localStorage.getItem('woneUserData');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                updateUIToLoggedIn(user.name);
            } catch (e) {
                console.error("Error parsing user data");
                showModal();
            }
        } else {
            showModal();
        }
    }

    function showModal() {
        if (onboardingModal) {
            setTimeout(() => {
                onboardingModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // block scroll
            }, 1000); // Small delay on load
        }
    }

    function updateUIToLoggedIn(name) {
        const greeting = `OLÁ, ${name.toUpperCase()}`;
        if (loginLinkDesktop) loginLinkDesktop.textContent = greeting;
        if (loginLinkMobile) loginLinkMobile.textContent = greeting;
    }

    const modalClose = document.getElementById('modalClose');

    if (onboardingModal) {
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                onboardingModal.classList.remove('active');
                document.body.style.overflow = '';
            });
        }

        // Phone mask (XX) XXXXX-XXXX
        phoneInput.addEventListener('input', function (e) {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
            e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
        });

        // Form submission
        onboardingForm.addEventListener('submit', function (e) {
            e.preventDefault();
            
            const name = document.getElementById('woneName').value.trim();
            const surname = document.getElementById('woneSurname').value.trim();
            const phone = phoneInput.value.trim();
            const email = document.getElementById('woneEmail').value.trim();

            if (name && surname && phone.length >= 14 && email) {
                const userData = {
                    name: name,
                    surname: surname,
                    phone: phone,
                    email: email
                };
                
                localStorage.setItem('woneUserData', JSON.stringify(userData));
                updateUIToLoggedIn(name);
                
                onboardingModal.classList.remove('active');
                document.body.style.overflow = '';
            } else {
                alert('Por favor, preencha todos os campos corretamente.');
            }
        });
    }

    // Initialize check
    checkUserIdentity();

    // --- Cart Drawer Logic ---
    const cartToggleDesktop = document.getElementById('cartToggleDesktop');
    const cartToggleMobile = document.getElementById('cartToggleMobile');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartSubtotalValue = document.getElementById('cartSubtotalValue');
    const cartGreeting = document.getElementById('cartGreeting');
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
    const cartBadges = document.querySelectorAll('.cart-badge');

    let cart = JSON.parse(localStorage.getItem('woneCart')) || [];

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadges.forEach(badge => {
            badge.textContent = totalItems;
            if (totalItems > 0) {
                badge.style.color = '#ff0000'; // Red badge as requested
                badge.style.fontWeight = 'bold';
            } else {
                badge.style.color = '';
                badge.style.fontWeight = '';
            }
        });

        const userData = localStorage.getItem('woneUserData');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                if (cartGreeting) cartGreeting.textContent = `Olá, ${user.name}, seu carrinho está pronto!`;
            } catch(e) {}
        }

        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const cartItemHTML = `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                        <div class="cart-item-qty">
                            <button class="qty-btn minus" data-index="${index}">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn plus" data-index="${index}">+</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
        });

        if (cartSubtotalValue) {
            cartSubtotalValue.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        }

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => updateQuantity(e.target.dataset.index, -1));
        });
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => updateQuantity(e.target.dataset.index, 1));
        });
    }

    function updateQuantity(index, change) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
    }

    function saveCart() {
        localStorage.setItem('woneCart', JSON.stringify(cart));
        updateCartUI();
    }

    function openCart() {
        if(cartDrawer) cartDrawer.classList.add('active');
        if(cartOverlay) cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        updateCartUI();
    }

    function closeCart() {
        if(cartDrawer) cartDrawer.classList.remove('active');
        if(cartOverlay) cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (cartToggleDesktop) cartToggleDesktop.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
    if (cartToggleMobile) cartToggleMobile.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            const existingItem = cart.find(item => item.id === id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1 });
            }
            saveCart();
            openCart();
        });
    });

    updateCartUI();
});
