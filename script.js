/**
 * VINCULO DE AMOR - LUXURY STREETWEAR & ARCHIVE
 * Interactive Logic & Micro-interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // STATE MANAGEMENT (PERSISTENT ACROSS PAGES)
  // ==========================================
  let currentCurrency = localStorage.getItem('vinculo_currency') || 'USD';
  const currencyRates = {
    USD: { symbol: '$', rate: 1.0 },
    IDN: { symbol: 'Rp ', rate: 16000.0 },
    IDR: { symbol: 'Rp ', rate: 16000.0 },
    EUR: { symbol: '€', rate: 0.92 },
    GBP: { symbol: '£', rate: 0.79 },
    JPY: { symbol: '¥', rate: 155.0 }
  };

  let cart = [];
  try {
    const savedCart = localStorage.getItem('vinculo_cart');
    if (savedCart) cart = JSON.parse(savedCart);
  } catch (e) {
    cart = [];
  }

  let wishlist = new Set();
  try {
    const savedWishlist = localStorage.getItem('vinculo_wishlist');
    if (savedWishlist) wishlist = new Set(JSON.parse(savedWishlist));
  } catch (e) {
    wishlist = new Set();
  }

  function saveCartState() {
    try {
      localStorage.setItem('vinculo_cart', JSON.stringify(cart));
    } catch (e) {}
  }

  function saveWishlistState() {
    try {
      localStorage.setItem('vinculo_wishlist', JSON.stringify(Array.from(wishlist)));
    } catch (e) {}
  }

  // ==========================================
  // STICKY HEADER & SCROLL BEHAVIOR
  // ==========================================
  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (!siteHeader) return;
    if (window.scrollY > 40) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  });

  // ==========================================
  // CURRENCY SWITCHER
  // ==========================================
  const currencySelector = document.getElementById('currencySelector');
  if (currencySelector) {
    currencySelector.value = currentCurrency;
    currencySelector.addEventListener('change', (e) => {
      currentCurrency = e.target.value;
      try {
        localStorage.setItem('vinculo_currency', currentCurrency);
      } catch (err) {}
      updateAllPrices();
      renderCart();
      showToast(`Currency updated to ${currentCurrency}`);
    });
  }

  function formatPrice(usdPrice) {
    const curr = currencyRates[currentCurrency] || currencyRates.USD;
    const { symbol, rate } = curr;
    const converted = usdPrice * rate;
    if (currentCurrency === 'IDN' || currentCurrency === 'IDR') {
      return `${symbol}${Math.round(converted).toLocaleString('id-ID')}`;
    }
    if (currentCurrency === 'JPY') {
      return `${symbol}${Math.round(converted).toLocaleString('ja-JP')}`;
    }
    return `${symbol}${converted.toFixed(2)}`;
  }

  function updateAllPrices() {
    document.querySelectorAll('[data-usd-price]').forEach((el) => {
      const baseUSD = parseFloat(el.getAttribute('data-usd-price'));
      if (!isNaN(baseUSD)) {
        el.textContent = formatPrice(baseUSD);
      }
    });
  }

  // ==========================================
  // TOAST NOTIFICATIONS
  // ==========================================
  const toastNotice = document.getElementById('toastNotice');
  let toastTimer = null;

  function showToast(message) {
    if (!toastNotice) return;
    toastNotice.querySelector('.toast-msg').textContent = message;
    toastNotice.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 3200);
  }

  // ==========================================
  // CART DRAWER & OPERATIONS
  // ==========================================
  const cartDrawer = document.getElementById('cartDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const cartToggleBtns = document.querySelectorAll('.cart-toggle-btn');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartItemsWrap = document.getElementById('cartItemsWrap');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartCountBadges = document.querySelectorAll('.cart-count-badge');
  const cartShippingBar = document.getElementById('cartShippingBar');
  const cartShippingMsg = document.getElementById('cartShippingMsg');

  function openCart() {
    cartDrawer.classList.add('active');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('active');
    drawerBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  cartToggleBtns.forEach(btn => btn.addEventListener('click', openCart));
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => {
    closeCart();
    if (chatDrawer) chatDrawer.classList.remove('active');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      if (chatDrawer) chatDrawer.classList.remove('active');
    }
  });

  function renderCart() {
    if (!cartItemsWrap) return;
    cartItemsWrap.innerHTML = '';

    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    cartCountBadges.forEach(badge => badge.textContent = totalQty);

    if (cart.length === 0) {
      cartItemsWrap.innerHTML = `
        <div class="cart-empty-msg">
          <p style="font-family: var(--font-serif); font-size: 1.25rem; margin-bottom: 0.5rem;">Your bag is empty.</p>
          <p style="font-size: 0.85rem; color: var(--text-dark-muted);">Explore our latest arrivals and select timeless staples.</p>
        </div>
      `;
      if (cartSubtotalEl) cartSubtotalEl.textContent = formatPrice(0);
      if (cartShippingBar) cartShippingBar.style.width = '0%';
      if (cartShippingMsg) cartShippingMsg.textContent = 'Add items for complimentary global express shipping over $150.';
      return;
    }

    let subtotalUSD = 0;

    cart.forEach((item, index) => {
      subtotalUSD += item.priceUSD * item.qty;
      const itemRow = document.createElement('div');
      itemRow.className = 'cart-item-row';
      itemRow.innerHTML = `
        <img src="${item.img}" alt="${item.title}" class="cart-item-img" />
        <div class="cart-item-info">
          <h4 class="cart-item-title">${item.title}</h4>
          <div class="cart-item-meta">${item.color} / Size ${item.size}</div>
          <div class="cart-qty-ctrl">
            <button class="qty-btn" onclick="updateItemQty(${index}, -1)">−</button>
            <span style="font-family: var(--font-mono); font-size: 0.85rem;">${item.qty}</span>
            <button class="qty-btn" onclick="updateItemQty(${index}, 1)">+</button>
            <button style="margin-left: 0.8rem; font-size: 0.72rem; color: #a19a93; text-decoration: underline;" onclick="removeItem(${index})">Remove</button>
          </div>
        </div>
        <div class="cart-item-price">${formatPrice(item.priceUSD * item.qty)}</div>
      `;
      cartItemsWrap.appendChild(itemRow);
    });

    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatPrice(subtotalUSD);
    }

    // Shipping progress ($150 target)
    if (cartShippingBar && cartShippingMsg) {
      const remainingUSD = 150 - subtotalUSD;
      const progressPercent = Math.min(100, Math.round((subtotalUSD / 150) * 100));
      cartShippingBar.style.width = `${progressPercent}%`;
      if (remainingUSD <= 0) {
        cartShippingMsg.innerHTML = `<span style="color: #15803d; font-weight: 600;">✓ You have unlocked complimentary worldwide express delivery!</span>`;
      } else {
        cartShippingMsg.textContent = `Add ${formatPrice(remainingUSD)} more to unlock free express shipping.`;
      }
    }
  }

  window.updateItemQty = (index, delta) => {
    if (cart[index]) {
      cart[index].qty += delta;
      if (cart[index].qty <= 0) {
        cart.splice(index, 1);
        showToast('Item removed from your bag');
      }
      saveCartState();
      renderCart();
    }
  };

  window.removeItem = (index) => {
    if (cart[index]) {
      cart.splice(index, 1);
      saveCartState();
      renderCart();
      showToast('Item removed from your bag');
    }
  };

  window.addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id && item.size === product.size);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCartState();
    renderCart();
    // Keranjang tidak otomatis muncul terus saat menambahkan barang
    showToast(`Ditambahkan ke keranjang: ${product.title}`);
  };

  // Add event listener to all "Quick Add" & "Add to Bag" buttons
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id');
      const title = btn.getAttribute('data-title');
      const price = parseFloat(btn.getAttribute('data-price'));
      const img = btn.getAttribute('data-img');
      const color = btn.getAttribute('data-color') || 'Washed Black';
      const size = btn.getAttribute('data-size') || 'L';

      window.addToCart({ id, title, priceUSD: price, img, color, size });
    });
  });

  // Spotlight gallery thumbnail switcher
  const spotlightMainImg = document.getElementById('spotlightMainImg');
  const spotlightThumbBtns = document.querySelectorAll('.spotlight-thumb-btn');
  spotlightThumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextSrc = btn.getAttribute('data-spotlight-src');
      if (spotlightMainImg && nextSrc) {
        spotlightMainImg.src = nextSrc;
      }
      spotlightThumbBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Spotlight product size selector
  let spotlightSelectedSize = 'M';
  const sizeBtns = document.querySelectorAll('.size-btn');
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      spotlightSelectedSize = btn.getAttribute('data-size');
    });
  });

  const spotlightBuyBtn = document.getElementById('spotlightBuyBtn');
  if (spotlightBuyBtn) {
    spotlightBuyBtn.addEventListener('click', () => {
      window.addToCart({
        id: 'spotlight-tee-001',
        title: 'Iconic Layered Tee',
        priceUSD: 75,
        img: spotlightMainImg ? spotlightMainImg.getAttribute('src') : 'aset/flyup.jfif',
        color: 'Tokyo Onyx',
        size: spotlightSelectedSize
      });
    });
  }

  // Checkout Button - Direct to WhatsApp (087864530393)
  const checkoutBtn = document.getElementById('cartCheckoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Keranjang belanja Anda masih kosong.');
        return;
      }

      const phoneNumber = '6287864530393';

      let message = `*VINCULO DE AMOR — Order Request*\n\n`;
      message += `Halo, saya ingin memesan produk berikut dari website:\n\n`;
      message += `--------------------------------\n`;

      let subtotalUSD = 0;
      cart.forEach((item, idx) => {
        const itemTotalUSD = item.priceUSD * item.qty;
        subtotalUSD += itemTotalUSD;
        message += `${idx + 1}. *${item.title}*\n`;
        message += `   • Ukuran: ${item.size}\n`;
        message += `   • Warna: ${item.color}\n`;
        message += `   • Jumlah: ${item.qty} pcs\n`;
        message += `   • Subtotal: ${formatPrice(itemTotalUSD)}\n\n`;
      });

      message += `--------------------------------\n`;
      message += `*TOTAL ESTIMASI:* ${formatPrice(subtotalUSD)} (${currentCurrency})\n\n`;
      message += `Mohon konfirmasi ketersediaan stok & petunjuk pembayarannya. Terima kasih!`;

      const encodedMsg = encodeURIComponent(message);
      const waUrl = `https://wa.me/${phoneNumber}?text=${encodedMsg}`;

      showToast('Mengarahkan ke WhatsApp...');
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 300);
    });
  }

  // ==========================================
  // WISHLIST FUNCTIONALITY
  // ==========================================
  const wishlistBadge = document.getElementById('wishlistBadge');
  function syncWishlistUI() {
    if (wishlistBadge) {
      wishlistBadge.textContent = wishlist.size;
      wishlistBadge.style.display = wishlist.size > 0 ? 'flex' : 'none';
    }
    document.querySelectorAll('.product-wishlist-btn').forEach(btn => {
      const id = btn.getAttribute('data-id') || 'item';
      if (wishlist.has(id)) {
        btn.classList.add('active');
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="var(--accent-burgundy)" stroke="var(--accent-burgundy)" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
      }
    });
  }
  syncWishlistUI();

  document.querySelectorAll('.product-wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id') || 'item';
      if (wishlist.has(id)) {
        wishlist.delete(id);
        btn.classList.remove('active');
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
        showToast('Removed from saved wishlist');
      } else {
        wishlist.add(id);
        btn.classList.add('active');
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="var(--accent-burgundy)" stroke="var(--accent-burgundy)" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
        showToast('Added to your personal wishlist');
      }
      saveWishlistState();
      if (wishlistBadge) {
        wishlistBadge.textContent = wishlist.size;
        wishlistBadge.style.display = wishlist.size > 0 ? 'flex' : 'none';
      }
    });
  });

  // ==========================================
  // FRESH ARRIVALS & COLLECTIONS FILTER TABS
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const productCards = document.querySelectorAll('.product-card[data-category]');
  const collectionSearchInput = document.getElementById('collectionSearchInput');
  let activeCategoryFilter = 'all';

  function applyProductFilters() {
    const query = collectionSearchInput ? collectionSearchInput.value.trim().toLowerCase() : '';
    productCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      const titleEl = card.querySelector('.product-title');
      const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
      const matchesCat = activeCategoryFilter === 'all' || cat === activeCategoryFilter;
      const matchesQuery = !query || titleText.includes(query);

      if (matchesCat && matchesQuery) {
        card.style.display = 'flex';
        setTimeout(() => card.style.opacity = '1', 30);
      } else {
        card.style.opacity = '0';
        setTimeout(() => card.style.display = 'none', 200);
      }
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategoryFilter = btn.getAttribute('data-filter');
      applyProductFilters();
    });
  });

  if (collectionSearchInput) {
    collectionSearchInput.addEventListener('input', applyProductFilters);
  }

  const productSortSelect = document.getElementById('productSortSelect');
  const productGridContainer = document.querySelector('.product-grid');
  if (productSortSelect && productGridContainer) {
    const originalCardsOrder = Array.from(productGridContainer.querySelectorAll('.product-card'));
    productSortSelect.addEventListener('change', () => {
      const sortMode = productSortSelect.value;
      const cards = Array.from(productGridContainer.querySelectorAll('.product-card'));
      if (sortMode === 'default') {
        originalCardsOrder.forEach(card => productGridContainer.appendChild(card));
        return;
      }
      cards.sort((a, b) => {
        const priceA = parseFloat(a.querySelector('[data-usd-price]')?.getAttribute('data-usd-price') || 0);
        const priceB = parseFloat(b.querySelector('[data-usd-price]')?.getAttribute('data-usd-price') || 0);
        return sortMode === 'price-asc' ? priceA - priceB : priceB - priceA;
      });
      cards.forEach(card => productGridContainer.appendChild(card));
    });
  }

  // Support ?category= query parameter on collections.html
  if (filterBtns.length > 0 && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    if (catParam) {
      const matchBtn = document.querySelector(`.filter-btn[data-filter="${catParam}"]`);
      if (matchBtn) {
        matchBtn.click();
      }
    }
  }

  // ==========================================
  // CATEGORIES INTERACTIVE LIST
  // ==========================================
  const categoryItems = document.querySelectorAll('.category-item');
  const categoryFeaturedImg = document.getElementById('categoryFeaturedImg');
  const categoryImages = {
    hoodies: 'aset/13.jpeg',
    tees: 'aset/2.jpeg',
    oversized: 'aset/flyup.jfif',
    outerwear: 'aset/4.jfif',
    pants: 'aset/14.jpeg',
    accessories: 'aset/23.jfif'
  };

  categoryItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const catKey = item.getAttribute('data-cat-img');
      if (categoryFeaturedImg && categoryImages[catKey]) {
        categoryFeaturedImg.src = categoryImages[catKey];
      }
    });
  });

  // ==========================================
  // MP3 AUDIO PLAYER ("An hour, unhurried" - K. by Cigarettes After Sex)
  // ==========================================
  const unhurriedAudioBtn = document.getElementById('unhurriedAudioBtn');
  const unhurriedBtnText = document.getElementById('unhurriedBtnText');
  const campaignAudio = document.getElementById('campaignAudio');
  const audioPlayerBar = document.getElementById('audioPlayerBar');
  const audioPlayPauseToggle = document.getElementById('audioPlayPauseToggle');
  const audioCloseBtn = document.getElementById('audioCloseBtn');
  const audioTimeDisplay = document.getElementById('audioTimeDisplay');
  const audioProgressBar = document.getElementById('audioProgressBar');
  const audioProgressContainer = document.getElementById('audioProgressContainer');

  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function playTrack() {
    if (!campaignAudio) return;
    campaignAudio.play().then(() => {
      audioPlayerBar.classList.add('active', 'playing');
      if (audioPlayPauseToggle) audioPlayPauseToggle.innerHTML = '❚❚ Pause';
      if (unhurriedBtnText) unhurriedBtnText.textContent = 'Pause: K. — Cigarettes After Sex';
      showToast('Now Playing: K. — Cigarettes After Sex');
    }).catch(err => {
      console.warn('Playback error or blocked by policy:', err);
    });
  }

  function pauseTrack() {
    if (!campaignAudio) return;
    campaignAudio.pause();
    audioPlayerBar.classList.remove('playing');
    if (audioPlayPauseToggle) audioPlayPauseToggle.innerHTML = '► Play';
    if (unhurriedBtnText) unhurriedBtnText.textContent = 'Play: K. — Cigarettes After Sex';
    showToast('Playback Paused: K. — Cigarettes After Sex');
  }

  function toggleAudioPlayback() {
    if (!campaignAudio) return;
    if (campaignAudio.paused) {
      playTrack();
    } else {
      pauseTrack();
    }
  }

  if (unhurriedAudioBtn) unhurriedAudioBtn.addEventListener('click', toggleAudioPlayback);
  if (audioPlayPauseToggle) audioPlayPauseToggle.addEventListener('click', toggleAudioPlayback);

  if (campaignAudio) {
    campaignAudio.addEventListener('timeupdate', () => {
      const cur = campaignAudio.currentTime;
      const dur = campaignAudio.duration || 319;
      if (audioTimeDisplay) {
        audioTimeDisplay.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
      if (audioProgressBar && dur > 0) {
        audioProgressBar.style.width = `${(cur / dur) * 100}%`;
      }
    });

    campaignAudio.addEventListener('ended', () => {
      audioPlayerBar.classList.remove('playing');
      if (audioPlayPauseToggle) audioPlayPauseToggle.innerHTML = '► Play';
      if (unhurriedBtnText) unhurriedBtnText.textContent = 'Play: K. — Cigarettes After Sex';
      if (audioProgressBar) audioProgressBar.style.width = '0%';
    });
  }

  if (audioProgressContainer && campaignAudio) {
    audioProgressContainer.addEventListener('click', (e) => {
      const rect = audioProgressContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const dur = campaignAudio.duration || 319;
      const targetTime = (clickX / width) * dur;
      campaignAudio.currentTime = targetTime;
    });
  }

  if (audioCloseBtn) {
    audioCloseBtn.addEventListener('click', () => {
      pauseTrack();
      audioPlayerBar.classList.remove('active');
    });
  }

  // ==========================================
  // FLAGSHIP STORE REAL-TIME STATUS (TOKYO JST)
  // ==========================================
  const storeStatusBadge = document.getElementById('storeStatusBadge');
  function updateStoreStatus() {
    if (!storeStatusBadge) return;
    // Tokyo is UTC + 9
    const now = new Date();
    const tokyoHour = (now.getUTCHours() + 9) % 24;
    const tokyoMin = now.getUTCMinutes();
    const formattedTokyoTime = `${String(tokyoHour).padStart(2, '0')}:${String(tokyoMin).padStart(2, '0')} JST`;

    // Flagship opening hours: 11:00 to 20:00 (11am to 8pm)
    if (tokyoHour >= 11 && tokyoHour < 20) {
      storeStatusBadge.innerHTML = `
        <span class="status-dot" style="background: #22c55e;"></span>
        <span>OPEN NOW &bull; Closes 20:00 (${formattedTokyoTime})</span>
      `;
      storeStatusBadge.style.color = '#15803d';
      storeStatusBadge.style.background = 'rgba(34, 197, 94, 0.12)';
    } else {
      storeStatusBadge.innerHTML = `
        <span class="status-dot" style="background: #eab308;"></span>
        <span>FLAGSHIP CLOSED &bull; Opens 11:00 (${formattedTokyoTime})</span>
      `;
      storeStatusBadge.style.color = '#854d0e';
      storeStatusBadge.style.background = 'rgba(234, 179, 8, 0.12)';
    }
  }
  updateStoreStatus();
  setInterval(updateStoreStatus, 60000);

  // ==========================================
  // FLOATING CONCIERGE CHAT WIDGET
  // ==========================================
  const floatingChatPill = document.getElementById('floatingChatPill');
  const chatDrawer = document.getElementById('chatDrawer');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatInput = document.getElementById('chatInput');
  const chatSendBtn = document.getElementById('chatSendBtn');
  const chatBody = document.getElementById('chatBody');

  if (floatingChatPill && chatDrawer) {
    floatingChatPill.addEventListener('click', () => {
      chatDrawer.classList.toggle('active');
    });
  }

  if (chatCloseBtn) {
    chatCloseBtn.addEventListener('click', () => {
      chatDrawer.classList.remove('active');
    });
  }

  function appendChat(text, sender = 'bot') {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;
    chatBody.appendChild(bubble);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function handleUserMessage() {
    const query = chatInput.value.trim();
    if (!query) return;
    appendChat(query, 'user');
    chatInput.value = '';

    const lower = query.toLowerCase();
    setTimeout(() => {
      if (lower.includes('size') || lower.includes('fit') || lower.includes('sizing')) {
        appendChat('Our silhouettes are engineered with relaxed, dropped-shoulder boxy cuts. We recommend staying true to your standard size for the intended draped street look, or sizing down for a closer classic fit.');
      } else if (lower.includes('ship') || lower.includes('delivery') || lower.includes('ongkir')) {
        appendChat('We offer complimentary express tracked shipping globally on all orders over $150. Domestic Tokyo deliveries arrive in 1-2 business days; international shipments arrive within 3-5 business days via DHL Express.');
      } else if (lower.includes('store') || lower.includes('tokyo') || lower.includes('shibuya') || lower.includes('flagship')) {
        appendChat('The Shibuya Flagship is located at 1-28-4 Jinnan, Shibuya-ku, Tokyo. We are open daily from 11:00 AM to 8:00 PM JST with our full physical archive and sound lounge.');
      } else if (lower.includes('return') || lower.includes('exchange')) {
        appendChat('We provide a 30-day effortless complimentary return window for unworn items in their original archival packaging with tags intact.');
      } else {
        appendChat('Thank you for contacting VINCULO DE AMOR concierge. One of our archive curators will assist with your selection or sizing inquiry shortly.');
      }
    }, 600);
  }

  if (chatSendBtn) chatSendBtn.addEventListener('click', handleUserMessage);
  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleUserMessage();
    });
  }

  // ==========================================
  // NEWSLETTER SUBSCRIPTION
  // ==========================================
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value) {
        showToast('Welcome to The Archive Circle. Exclusive drop invite sent.');
        emailInput.value = '';
      }
    });
  }

  // ==========================================
  // STYLE JOURNAL: FILTERS & ESSAY READER MODAL
  // ==========================================
  const journalFilterBtns = document.querySelectorAll('[data-journal-filter]');
  const journalArticleCards = document.querySelectorAll('.journal-card[data-journal-cat]');

  journalFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      journalFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-journal-filter');

      journalArticleCards.forEach(card => {
        const cat = card.getAttribute('data-journal-cat');
        if (target === 'all' || cat === target) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  const journalModalOverlay = document.getElementById('journalModalOverlay');
  const journalModalClose = document.getElementById('journalModalClose');
  const journalModalImg = document.getElementById('journalModalImg');
  const journalModalMeta = document.getElementById('journalModalMeta');
  const journalModalTitle = document.getElementById('journalModalTitle');
  const journalModalBody = document.getElementById('journalModalBody');

  const essayContents = {
    tokyo: {
      img: 'images/journal_1.jpg',
      meta: 'Architecture • Tokyo • 6 Min Read',
      title: 'UNDERCOVER ARCHIVE: THE TOKYO DROP',
      paragraphs: [
        'Tucked beneath the quiet backstreets of Jinnan, Shibuya-ku, our seasonal Tokyo archive was conceived as an antidote to the hyper-accelerated pace of modern retail. Concrete walls, brushed steel garment rails, and warm travertine plinths create an atmosphere where fabric weight and seam construction can be studied without distraction.',
        'For the Autumn / Winter 2026 capsule, our pattern makers collaborated with independent ateliers across Tokyo and Kyoto to refine dropped-shoulder proportions and asymmetric layering. Rather than chasing disposable seasonal graphics, every silhouette begins with structural volume and ease of movement.',
        'Each numbered piece is washed in small batches to achieve a nuanced dry-hand patina from day one—honoring the Japanese philosophy of wabi-sabi while preserving modern street utility.'
      ]
    },
    cotton: {
      img: 'images/journal_2.jpg',
      meta: 'Materiality • Craft • 5 Min Read',
      title: 'THE ART OF HEAVYWEIGHT COTTON',
      paragraphs: [
        'True comfort is never accidental; it is engineered down to the yarn twist. Standard mass-market tees average 150 to 180 GSM—thin enough to lose their collar structure after a single season. At VINCULO DE AMOR, our signature jersey knit starts at 320 GSM, ascending to 480 GSM for our heavyweight French terry hoodies.',
        'By utilizing ring-spun combed organic cotton with tighter loop tension, our garments maintain an architectural drape that holds away from the body rather than clinging. The result is a boxy silhouette with crisp shoulder framing and breathable interior softness.',
        'Over months of wear, heavyweight textiles mold subtly to your posture, developing character without thinning or warping.'
      ]
    },
    music: {
      img: 'images/journal_3.jpg',
      meta: 'Music • Frequencies • Sound Archive',
      title: 'K. — CIGARETTES AFTER SEX & MIDNIGHT FREQUENCIES',
      paragraphs: [
        'Sound has always shaped the visual cadence of VINCULO DE AMOR. Inside our flagship listening room, tempo slows down to match the nocturnal calm of late-night Tokyo.',
        'Selected for our "An hour, unhurried" campaign, "K." by Cigarettes After Sex mirrors the restraint of our monochrome palette: sparse reverb-drenched guitar chords, unhurried phrasing, and quiet emotional weight.',
        'Put on headphones, start the track in the audio bar below, and explore the AW26 archive at your own rhythm.'
      ]
    },
    drape: {
      img: 'aset/18.jfif',
      meta: 'Silhouette • Design • 4 Min Read',
      title: 'OVERSIZED PROPORTIONS: ARCHITECTURAL DRAPE',
      paragraphs: [
        'An oversized cut succeeds only when shoulder seams, sleeve pitch, and hem ribbing are calibrated together. Simply scaling up a conventional pattern creates excess bulk at the waist.',
        'Our studio widens the chest block while slightly cropping the body length and reinforcing the neckline with double-needle 1x1 rib—ensuring every hoodie and boxy tee rests cleanly above cargo trousers and wide-leg denim.'
      ]
    },
    denim: {
      img: 'aset/6.jpeg',
      meta: 'Textile • Archive • 5 Min Read',
      title: 'RAW SELVEDGE & GARMENT-DYED PATINA',
      paragraphs: [
        'Woven slowly on vintage shuttle looms, our Japanese raw selvedge denim and contrast-stitch utility jackets begin crisp and structured, gradually softening into a bespoke second skin mapped to your daily routine.',
        'Paired with mineral-washed fleece and matte hardware, every seam tells the quiet story of wear over time.'
      ]
    },
    shibuya: {
      img: 'aset/19.jfif',
      meta: 'Culture • Space • 4 Min Read',
      title: 'SHIBUYA AFTER HOURS: SOUND LOUNGE SESSIONS',
      paragraphs: [
        'Every Friday evening after dusk, the Shibuya flagship lowers its architectural blinds and opens the vinyl listening lounge to friends of the archive, independent stylists, and collectors.',
        'Clothing is only half the conversation; community, unhurried dialogue, and shared taste complete the space.'
      ]
    }
  };

  function closeJournalModal() {
    if (journalModalOverlay) {
      journalModalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  document.querySelectorAll('[data-open-essay]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const key = btn.getAttribute('data-open-essay');
      const essay = essayContents[key];
      if (!essay || !journalModalOverlay) return;

      if (journalModalImg) journalModalImg.src = essay.img;
      if (journalModalMeta) journalModalMeta.textContent = essay.meta;
      if (journalModalTitle) journalModalTitle.textContent = essay.title;
      if (journalModalBody) {
        journalModalBody.innerHTML = essay.paragraphs.map(p => `<p>${p}</p>`).join('');
      }
      journalModalOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  if (journalModalClose) journalModalClose.addEventListener('click', closeJournalModal);
  if (journalModalOverlay) {
    journalModalOverlay.addEventListener('click', (e) => {
      if (e.target === journalModalOverlay) closeJournalModal();
    });
  }

  // ==========================================
  // CONTACT PAGE: WHATSAPP INQUIRY & FAQ ACCORDION
  // ==========================================
  const contactInquiryForm = document.getElementById('contactInquiryForm');
  if (contactInquiryForm) {
    contactInquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName')?.value.trim() || '';
      const email = document.getElementById('contactEmail')?.value.trim() || '';
      const topic = document.getElementById('contactTopic')?.value || 'General Inquiry';
      const messageText = document.getElementById('contactMessage')?.value.trim() || '';

      const waText = `*VINCULO DE AMOR — Client Inquiry*\n\n` +
        `• *Nama:* ${name}\n` +
        `• *Email:* ${email}\n` +
        `• *Topik:* ${topic}\n\n` +
        `*Pesan:*\n${messageText}`;

      const waUrl = `https://wa.me/6287864530393?text=${encodeURIComponent(waText)}`;
      showToast('Membuka WhatsApp Concierge...');
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 250);
    });
  }

  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // Expose cart & audio helpers globally
  window.openCart = openCart;

  // Initial render
  renderCart();
  updateAllPrices();
});
