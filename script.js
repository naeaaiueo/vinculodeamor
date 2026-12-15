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
        <div class="cart-item-price-col">
          <div class="cart-item-price">${formatPrice(item.priceUSD * item.qty)}</div>
          ${item.originalPriceUSD && item.originalPriceUSD > item.priceUSD ? `<div class="cart-item-orig-price">${formatPrice(item.originalPriceUSD * item.qty)}</div>` : ''}
        </div>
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
    const addQty = Math.max(1, parseInt(product.qty, 10) || 1);
    const existing = cart.find(item => item.id === product.id && item.size === product.size);
    if (existing) {
      existing.qty += addQty;
    } else {
      cart.push({ ...product, qty: addQty });
    }
    saveCartState();
    renderCart();
    // Keranjang tidak otomatis muncul terus saat menambahkan barang
    const qtyLabel = addQty > 1 ? `${addQty}x ` : '';
    showToast(`Ditambahkan (${qtyLabel}Size ${product.size}): ${product.title}`);
  };

  // Add event listener to all "Quick Add" & "Add to Bag" buttons
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const title = btn.getAttribute('data-title');
      const price = parseFloat(btn.getAttribute('data-price'));
      const originalPrice = parseFloat(btn.getAttribute('data-original-price') || price);
      const discountPercent = parseInt(btn.getAttribute('data-discount-percent') || '0', 10);
      const img = btn.getAttribute('data-img');
      const color = btn.getAttribute('data-color') || 'Washed Black';
      const size = btn.getAttribute('data-size') || 'L';

      window.addToCart({ id, title, priceUSD: price, originalPriceUSD: originalPrice, discountPercent, img, color, size, qty: 1 });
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
        const discountNote = item.discountPercent > 0 ? ` *(Diskon -${item.discountPercent}%)*` : '';
        message += `${idx + 1}. *${item.title}*${discountNote}\n`;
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

  const freshSwipeTrack = document.getElementById('freshSwipeTrack');
  let updateFreshCarouselUI = () => {};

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
        card.classList.add('is-visible');
        setTimeout(() => card.style.opacity = '1', 30);
      } else {
        card.style.opacity = '0';
        setTimeout(() => {
          card.style.display = 'none';
          updateFreshCarouselUI();
        }, 200);
      }
    });

    if (freshSwipeTrack) {
      freshSwipeTrack.scrollTo({ left: 0, behavior: 'smooth' });
      setTimeout(updateFreshCarouselUI, 240);
    }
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
  // CONTACT PAGE: WHATSAPP INQUIRY, COMPLAINT PRESETS & FAQ ACCORDION
  // ==========================================
  const contactPresetBtns = document.querySelectorAll('.complaint-preset-btn[data-preset-msg]');
  const contactMessageField = document.getElementById('contactMessage');
  const contactTopicSelect = document.getElementById('contactTopic');

  contactPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const templateText = btn.getAttribute('data-preset-msg') || '';
      if (contactMessageField) {
        contactMessageField.value = templateText;
        contactMessageField.focus();
      }
      if (contactTopicSelect) {
        contactTopicSelect.value = 'Komplain Pesanan / Kendala Produk';
      }
      contactPresetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showToast('Kalimat komplain siap dikirim — lengkapi bagian [ ] jika perlu.');
    });
  });

  const contactInquiryForm = document.getElementById('contactInquiryForm');
  if (contactInquiryForm) {
    contactInquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName')?.value.trim() || '';
      const email = document.getElementById('contactEmail')?.value.trim() || '';
      const topic = contactTopicSelect?.value || 'General Inquiry';
      const messageText = contactMessageField?.value.trim() || '';
      const isComplaint = topic.toLowerCase().includes('komplain');
      const headerLabel = isComplaint ? 'Customer Complaint & Support' : 'Client Inquiry';

      const waText = `*VINCULO DE AMOR — ${headerLabel}*\n\n` +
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

  // ==========================================
  // UNIQLO-STYLE PRODUCT DETAIL MODAL & STAR RATINGS
  // ==========================================
  let userProductRatings = {};
  try {
    const savedRatings = localStorage.getItem('vinculo_ratings');
    if (savedRatings) userProductRatings = JSON.parse(savedRatings);
  } catch (e) {
    userProductRatings = {};
  }

  function getBaseRatingForId(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash * 31 + id.charCodeAt(i)) % 1000;
    }
    const baseScore = 4.7 + ((hash % 4) * 0.1);
    const baseCount = 48 + (hash % 185);
    return {
      score: Math.min(5.0, parseFloat(baseScore.toFixed(1))),
      count: baseCount
    };
  }

  function getProductRating(id) {
    const base = getBaseRatingForId(id);
    const userRating = userProductRatings[id];
    if (!userRating) return { ...base, userRating: 0 };
    const totalCount = base.count + 1;
    const avg = ((base.score * base.count) + userRating) / totalCount;
    return {
      score: parseFloat(avg.toFixed(1)),
      count: totalCount,
      userRating
    };
  }

  function buildStarIconsHTML(score) {
    const fullStars = Math.floor(score);
    const hasHalf = (score - fullStars) >= 0.4;
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        html += '<span class="star-filled">&#9733;</span>';
      } else if (i === fullStars + 1 && hasHalf) {
        html += '<span class="star-filled" style="opacity:0.65;">&#9733;</span>';
      } else {
        html += '<span style="color:#d6d3cd;">&#9733;</span>';
      }
    }
    return html;
  }

  function getSizeOptionsForProduct(id, cat, defaultSize) {
    if (id === 'fresh-19' || id === 'fresh-21') {
      return ['39', '40', '41', '42', '43'];
    }
    if (id === 'fresh-10' || id === 'fresh-16' || id === 'fresh-23' || defaultSize === 'OS') {
      return ['OS (All Size)'];
    }
    if (cat === 'bottoms') {
      return ['28', '30', '32', '34', '36'];
    }
    return ['XS', 'S', 'M', 'L', 'XL'];
  }

  function getProductDescription(cat, catLabel) {
    if (cat === 'hoodies') {
      return 'Dirancang dengan bahan fleece & rajut berketebalan tinggi (450–480 GSM) yang menjaga struktur bahu jatuh (dropped-shoulder) tetap rapi sekaligus hangat dan nyaman sepanjang hari.';
    }
    if (cat === 'outerwear') {
      return 'Potongan luar arsitektural dengan konstruksi jahitan presisi dan material pilihan kelas arsip untuk tampilan layering streetwear yang tegas dan tahan lama.';
    }
    if (cat === 'bottoms') {
      return 'Siluet wide-leg & cargo utilitas dengan jahitan kuat dan kenyamanan gerak maksimal, mudah dipadukan bersama tee boxy maupun hoodie oversized.';
    }
    if (cat === 'accessories') {
      return 'Aksesori dan alas kaki kurasi edisi terbatas VINCULO DE AMOR dengan detail finishing premium untuk menyempurnakan tampilan harian Anda.';
    }
    return `Terbuat dari katun organik pilihan (${catLabel || 'Heavyweight Cotton'}) dengan tekstur lembut, sirkulasi udara baik, dan potongan boxy relaks khas editorial.`;
  }

  // ==========================================
  // SELECTED PRODUCT DISCOUNTS (CURATED ARCHIVE SALE)
  // ==========================================
  const productDiscounts = {
    'fresh-2': { percent: 20 },  // Striped Resort Pinstripe Shirt: $95 -> $76
    'fresh-4': { percent: 15 },  // Champs Burgundy Leather Racing Jacket: $210 -> $178.50
    'fresh-8': { percent: 20 },  // Heavyweight Mesh Team Jersey: $90 -> $72
    'fresh-14': { percent: 20 }, // Drawcord Parachute Cargo Trousers: $150 -> $120
    'fresh-16': { percent: 25 }, // Crystal Embellished Crescent Mini Bag: $160 -> $120
    'fresh-19': { percent: 20 }  // Crimson Suede Speedcat Low Runner: $135 -> $108
  };

  // Inject Star Ratings & Selective Discounts onto .product-card
  const allProductCards = document.querySelectorAll('.product-card');
  allProductCards.forEach(card => {
    const quickAddBtn = card.querySelector('[data-add-to-cart]');
    const infoWrap = card.querySelector('.product-info');
    if (!quickAddBtn || !infoWrap) return;

    const prodId = quickAddBtn.getAttribute('data-id') || 'item';

    // Apply discount if this product is in curated discount list
    const discConfig = productDiscounts[prodId];
    if (discConfig && discConfig.percent > 0) {
      const originalUSD = parseFloat(quickAddBtn.getAttribute('data-price'));
      if (!isNaN(originalUSD) && originalUSD > 0) {
        const discountedUSD = parseFloat((originalUSD * (1 - discConfig.percent / 100)).toFixed(2));
        quickAddBtn.setAttribute('data-original-price', originalUSD);
        quickAddBtn.setAttribute('data-discount-percent', discConfig.percent);
        quickAddBtn.setAttribute('data-price', discountedUSD);

        const thumbWrap = card.querySelector('.product-thumb-wrap');
        if (thumbWrap && !thumbWrap.querySelector('.product-discount-badge')) {
          const discBadge = document.createElement('span');
          discBadge.className = 'product-discount-badge' + (thumbWrap.querySelector('.product-badge-tag') ? ' below-tag' : '');
          discBadge.textContent = `-${discConfig.percent}% OFF`;
          thumbWrap.appendChild(discBadge);
        }

        const priceRow = infoWrap.querySelector('.product-price-row');
        const origPriceEl = priceRow ? priceRow.querySelector('.product-price') : null;
        if (priceRow && origPriceEl) {
          const priceGroup = document.createElement('div');
          priceGroup.className = 'product-price-group';
          priceGroup.innerHTML = `
            <span class="product-price product-price-sale" data-usd-price="${discountedUSD}">${formatPrice(discountedUSD)}</span>
            <span class="product-price-original" data-usd-price="${originalUSD}">${formatPrice(originalUSD)}</span>
          `;
          priceRow.replaceChild(priceGroup, origPriceEl);
        }
      }
    }

    const ratingData = getProductRating(prodId);

    let ratingRow = infoWrap.querySelector('.product-rating-row');
    if (!ratingRow) {
      ratingRow = document.createElement('div');
      ratingRow.className = 'product-rating-row';
      ratingRow.setAttribute('data-rating-for', prodId);
      const priceRow = infoWrap.querySelector('.product-price-row');
      if (priceRow) {
        infoWrap.insertBefore(ratingRow, priceRow);
      } else {
        infoWrap.appendChild(ratingRow);
      }
    }
    ratingRow.innerHTML = `
      <span class="rating-stars">${buildStarIconsHTML(ratingData.score)}</span>
      <span class="rating-score">${ratingData.score.toFixed(1)}</span>
      <span class="rating-count">(${ratingData.count})</span>
    `;
  });

  // Create Uniqlo-style Product Detail Modal in DOM once
  let activeModalProduct = null;
  let activeModalSize = 'M';
  let activeModalQty = 1;

  if (allProductCards.length > 0 && !document.getElementById('productDetailOverlay')) {
    const modalWrapper = document.createElement('div');
    modalWrapper.innerHTML = `
      <div id="productDetailOverlay" class="pdm-overlay" aria-hidden="true">
        <div class="pdm-modal" role="dialog" aria-modal="true" aria-labelledby="pdmTitle">
          <button id="pdmCloseBtn" class="pdm-close" aria-label="Tutup detail produk">&times;</button>
          <div class="pdm-grid">
            <div class="pdm-media">
              <span id="pdmBadge" class="pdm-badge">Archive</span>
              <img id="pdmImg" src="" alt="" />
            </div>
            <div class="pdm-body">
              <div id="pdmCat" class="pdm-cat"></div>
              <h2 id="pdmTitle" class="pdm-title"></h2>
              <div class="pdm-rating-bar">
                <span id="pdmStars" class="pdm-stars"></span>
                <span id="pdmRatingScore" class="pdm-rating-text"></span>
                <span id="pdmReviewCount" class="pdm-review-count"></span>
              </div>
              <div class="pdm-price-row">
                <div class="pdm-price-group">
                  <div id="pdmPrice" class="pdm-price"></div>
                  <span id="pdmOrigPrice" class="pdm-orig-price" style="display: none;"></span>
                  <span id="pdmDiscountBadge" class="pdm-discount-pill" style="display: none;"></span>
                </div>
                <span class="pdm-stock-tag">&#10003; Ready Stock</span>
              </div>
              <p id="pdmDesc" class="pdm-desc"></p>

              <div class="pdm-section-label">
                <span>Warna</span>
                <span id="pdmColorName" class="sub"></span>
              </div>
              <div class="pdm-section-label">
                <span>Pilih Ukuran (Size)</span>
                <span id="pdmSelectedSizeLabel" class="sub"></span>
              </div>
              <div id="pdmSizeGrid" class="pdm-size-grid"></div>

              <div class="pdm-section-label">
                <span>Jumlah Pembelian</span>
                <span class="sub">Maks. 20 pcs / pesanan</span>
              </div>
              <div class="pdm-qty-wrap">
                <div class="pdm-qty-stepper">
                  <button type="button" id="pdmQtyMinus" class="pdm-qty-btn" aria-label="Kurangi jumlah">&minus;</button>
                  <span id="pdmQtyVal" class="pdm-qty-val">1</span>
                  <button type="button" id="pdmQtyPlus" class="pdm-qty-btn" aria-label="Tambah jumlah">+</button>
                </div>
                <div class="pdm-line-total">Subtotal: <strong id="pdmSubtotal"></strong></div>
              </div>

              <div class="pdm-actions">
                <button type="button" id="pdmAddCartBtn" class="pdm-add-btn">Tambah ke Keranjang</button>
                <button type="button" id="pdmWishBtn" class="pdm-wish-btn" aria-label="Simpan ke Wishlist">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </button>
              </div>

              <div class="pdm-rate-box">
                <span class="pdm-rate-label">Beri rating produk ini:</span>
                <div id="pdmRateStars" class="pdm-rate-stars">
                  <button type="button" class="pdm-rate-star-btn" data-star="1" aria-label="Bintang 1">&#9733;</button>
                  <button type="button" class="pdm-rate-star-btn" data-star="2" aria-label="Bintang 2">&#9733;</button>
                  <button type="button" class="pdm-rate-star-btn" data-star="3" aria-label="Bintang 3">&#9733;</button>
                  <button type="button" class="pdm-rate-star-btn" data-star="4" aria-label="Bintang 4">&#9733;</button>
                  <button type="button" class="pdm-rate-star-btn" data-star="5" aria-label="Bintang 5">&#9733;</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalWrapper.firstElementChild);

    const pdmOverlay = document.getElementById('productDetailOverlay');
    const pdmCloseBtn = document.getElementById('pdmCloseBtn');
    const pdmImg = document.getElementById('pdmImg');
    const pdmBadge = document.getElementById('pdmBadge');
    const pdmCat = document.getElementById('pdmCat');
    const pdmTitle = document.getElementById('pdmTitle');
    const pdmStars = document.getElementById('pdmStars');
    const pdmRatingScore = document.getElementById('pdmRatingScore');
    const pdmReviewCount = document.getElementById('pdmReviewCount');
    const pdmPrice = document.getElementById('pdmPrice');
    const pdmOrigPrice = document.getElementById('pdmOrigPrice');
    const pdmDiscountBadge = document.getElementById('pdmDiscountBadge');
    const pdmDesc = document.getElementById('pdmDesc');
    const pdmColorName = document.getElementById('pdmColorName');
    const pdmSelectedSizeLabel = document.getElementById('pdmSelectedSizeLabel');
    const pdmSizeGrid = document.getElementById('pdmSizeGrid');
    const pdmQtyMinus = document.getElementById('pdmQtyMinus');
    const pdmQtyPlus = document.getElementById('pdmQtyPlus');
    const pdmQtyVal = document.getElementById('pdmQtyVal');
    const pdmSubtotal = document.getElementById('pdmSubtotal');
    const pdmAddCartBtn = document.getElementById('pdmAddCartBtn');
    const pdmWishBtn = document.getElementById('pdmWishBtn');
    const pdmRateStarBtns = document.querySelectorAll('.pdm-rate-star-btn');

    function updateModalPricing() {
      if (!activeModalProduct) return;
      pdmPrice.textContent = formatPrice(activeModalProduct.priceUSD);
      if (activeModalProduct.discountPercent > 0 && activeModalProduct.originalPriceUSD > activeModalProduct.priceUSD) {
        pdmOrigPrice.textContent = formatPrice(activeModalProduct.originalPriceUSD);
        pdmOrigPrice.style.display = 'inline';
        pdmDiscountBadge.textContent = `Hemat ${activeModalProduct.discountPercent}%`;
        pdmDiscountBadge.style.display = 'inline-block';
      } else {
        pdmOrigPrice.style.display = 'none';
        pdmDiscountBadge.style.display = 'none';
      }
      pdmQtyVal.textContent = activeModalQty;
      pdmSubtotal.textContent = formatPrice(activeModalProduct.priceUSD * activeModalQty);
    }

    function updateModalRatingDisplay() {
      if (!activeModalProduct) return;
      const r = getProductRating(activeModalProduct.id);
      pdmStars.innerHTML = buildStarIconsHTML(r.score);
      pdmRatingScore.textContent = r.score.toFixed(1);
      pdmReviewCount.textContent = `(${r.count} ulasan)`;
      pdmRateStarBtns.forEach(btn => {
        const s = parseInt(btn.getAttribute('data-star'), 10);
        btn.classList.toggle('active', r.userRating > 0 && s <= r.userRating);
      });
      // Sync card rating row too
      document.querySelectorAll(`.product-rating-row[data-rating-for="${activeModalProduct.id}"]`).forEach(row => {
        row.innerHTML = `
          <span class="rating-stars">${buildStarIconsHTML(r.score)}</span>
          <span class="rating-score">${r.score.toFixed(1)}</span>
          <span class="rating-count">(${r.count})</span>
        `;
      });
    }

    function updateModalWishState() {
      if (!activeModalProduct) return;
      const isSaved = wishlist.has(activeModalProduct.id);
      pdmWishBtn.classList.toggle('active', isSaved);
      pdmWishBtn.innerHTML = isSaved
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="var(--accent-burgundy)" stroke="var(--accent-burgundy)" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
    }

    function closeProductModal() {
      pdmOverlay.classList.remove('active');
      pdmOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function openProductModal(card) {
      const quickAddBtn = card.querySelector('[data-add-to-cart]');
      if (!quickAddBtn) return;

      const id = quickAddBtn.getAttribute('data-id');
      const title = quickAddBtn.getAttribute('data-title');
      const priceUSD = parseFloat(quickAddBtn.getAttribute('data-price'));
      const originalPriceUSD = parseFloat(quickAddBtn.getAttribute('data-original-price') || priceUSD);
      const discountPercent = parseInt(quickAddBtn.getAttribute('data-discount-percent') || '0', 10);
      const img = quickAddBtn.getAttribute('data-img');
      const color = quickAddBtn.getAttribute('data-color') || 'Washed Black';
      const defaultSize = quickAddBtn.getAttribute('data-size') || 'M';
      const cat = card.getAttribute('data-category') || 'tees';
      const catLabelEl = card.querySelector('.product-category-label');
      const catLabel = catLabelEl ? catLabelEl.textContent : 'VINCULO DE AMOR ARCHIVE';
      const badgeEl = card.querySelector('.product-badge-tag');
      const badgeText = badgeEl ? badgeEl.textContent : 'AW26 Archive';

      activeModalProduct = { id, title, priceUSD, originalPriceUSD, discountPercent, img, color, cat, catLabel };
      const sizeList = getSizeOptionsForProduct(id, cat, defaultSize);
      activeModalSize = sizeList.includes(defaultSize) ? defaultSize : sizeList[0];
      activeModalQty = 1;

      pdmImg.src = img;
      pdmImg.alt = title;
      pdmBadge.textContent = badgeText;
      pdmCat.textContent = catLabel;
      pdmTitle.textContent = title;
      pdmDesc.textContent = getProductDescription(cat, catLabel);
      pdmColorName.textContent = color;
      pdmSelectedSizeLabel.textContent = activeModalSize;

      pdmSizeGrid.innerHTML = '';
      sizeList.forEach(sz => {
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.className = 'pdm-size-btn' + (sz === activeModalSize ? ' active' : '');
        sBtn.textContent = sz;
        sBtn.addEventListener('click', () => {
          activeModalSize = sz;
          pdmSelectedSizeLabel.textContent = sz;
          pdmSizeGrid.querySelectorAll('.pdm-size-btn').forEach(b => b.classList.remove('active'));
          sBtn.classList.add('active');
        });
        pdmSizeGrid.appendChild(sBtn);
      });

      updateModalPricing();
      updateModalRatingDisplay();
      updateModalWishState();

      pdmOverlay.classList.add('active');
      pdmOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    allProductCards.forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.product-wishlist-btn') || e.target.closest('[data-add-to-cart]')) {
          return;
        }
        openProductModal(card);
      });
    });

    pdmQtyMinus.addEventListener('click', () => {
      if (activeModalQty > 1) {
        activeModalQty -= 1;
        updateModalPricing();
      }
    });

    pdmQtyPlus.addEventListener('click', () => {
      if (activeModalQty < 20) {
        activeModalQty += 1;
        updateModalPricing();
      }
    });

    pdmAddCartBtn.addEventListener('click', () => {
      if (!activeModalProduct) return;
      window.addToCart({
        id: activeModalProduct.id,
        title: activeModalProduct.title,
        priceUSD: activeModalProduct.priceUSD,
        originalPriceUSD: activeModalProduct.originalPriceUSD,
        discountPercent: activeModalProduct.discountPercent,
        img: activeModalProduct.img,
        color: activeModalProduct.color,
        size: activeModalSize,
        qty: activeModalQty
      });
      closeProductModal();
    });

    pdmWishBtn.addEventListener('click', () => {
      if (!activeModalProduct) return;
      const cardBtn = document.querySelector(`.product-wishlist-btn[data-id="${activeModalProduct.id}"]`);
      if (cardBtn) {
        cardBtn.click();
      } else {
        if (wishlist.has(activeModalProduct.id)) {
          wishlist.delete(activeModalProduct.id);
        } else {
          wishlist.add(activeModalProduct.id);
        }
        saveWishlistState();
        syncWishlistUI();
      }
      updateModalWishState();
    });

    pdmRateStarBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (!activeModalProduct) return;
        const stars = parseInt(btn.getAttribute('data-star'), 10);
        userProductRatings[activeModalProduct.id] = stars;
        try {
          localStorage.setItem('vinculo_ratings', JSON.stringify(userProductRatings));
        } catch (e) {}
        updateModalRatingDisplay();
        showToast(`Terima kasih! Rating ${stars} bintang tersimpan.`);
      });
    });

    pdmCloseBtn.addEventListener('click', closeProductModal);
    pdmOverlay.addEventListener('click', (e) => {
      if (e.target === pdmOverlay) closeProductModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pdmOverlay.classList.contains('active')) {
        closeProductModal();
      }
    });
  }

  // Expose cart & audio helpers globally
  window.openCart = openCart;

  // Ensure lookbook video runs continuously
  const homeLookbookVideo = document.getElementById('homeLookbookVideo');
  if (homeLookbookVideo) {
    homeLookbookVideo.play().catch(() => {});
  }

  // ==========================================
  // FRESH ARRIVALS: SWIPE CAROUSEL & DRAG CONTROLS
  // ==========================================
  if (freshSwipeTrack) {
    const freshPrevBtn = document.getElementById('freshPrevBtn');
    const freshNextBtn = document.getElementById('freshNextBtn');
    const freshSwipeProgress = document.getElementById('freshSwipeProgress');
    const freshSwipeHint = document.getElementById('freshSwipeHint');

    updateFreshCarouselUI = () => {
      const visibleCards = Array.from(freshSwipeTrack.querySelectorAll('.product-card')).filter(
        c => c.style.display !== 'none'
      );
      const maxScroll = Math.max(0, freshSwipeTrack.scrollWidth - freshSwipeTrack.clientWidth);

      if (freshPrevBtn) freshPrevBtn.disabled = freshSwipeTrack.scrollLeft <= 2;
      if (freshNextBtn) freshNextBtn.disabled = maxScroll <= 4 || freshSwipeTrack.scrollLeft >= maxScroll - 4;

      if (freshSwipeProgress) {
        const pct = maxScroll <= 4
          ? 100
          : Math.max(18, Math.min(100, Math.round(((freshSwipeTrack.scrollLeft + freshSwipeTrack.clientWidth) / freshSwipeTrack.scrollWidth) * 100)));
        freshSwipeProgress.style.width = `${pct}%`;
      }

      if (freshSwipeHint) {
        freshSwipeHint.textContent = maxScroll <= 4
          ? `Menampilkan ${visibleCards.length} produk`
          : `↔ Geser produk ke samping (${visibleCards.length} koleksi)`;
      }
    };

    const getScrollStep = () => Math.max(280, Math.round(freshSwipeTrack.clientWidth * 0.78));

    if (freshPrevBtn) {
      freshPrevBtn.addEventListener('click', () => {
        freshSwipeTrack.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
      });
    }

    if (freshNextBtn) {
      freshNextBtn.addEventListener('click', () => {
        freshSwipeTrack.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
      });
    }

    freshSwipeTrack.addEventListener('scroll', updateFreshCarouselUI, { passive: true });
    window.addEventListener('resize', updateFreshCarouselUI);

    // Desktop mouse drag-to-swipe with click protection
    let isPointerDown = false;
    let didSwipeDrag = false;
    let dragStartX = 0;
    let dragScrollLeft = 0;

    freshSwipeTrack.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a')) return;
      isPointerDown = true;
      didSwipeDrag = false;
      dragStartX = e.pageX;
      dragScrollLeft = freshSwipeTrack.scrollLeft;
      freshSwipeTrack.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isPointerDown) return;
      const dx = e.pageX - dragStartX;
      if (Math.abs(dx) > 6) didSwipeDrag = true;
      freshSwipeTrack.scrollLeft = dragScrollLeft - dx;
    });

    const endSwipeDrag = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      freshSwipeTrack.classList.remove('is-dragging');
      if (didSwipeDrag) {
        setTimeout(() => { didSwipeDrag = false; }, 60);
      }
    };

    window.addEventListener('mouseup', endSwipeDrag);
    freshSwipeTrack.addEventListener('mouseleave', endSwipeDrag);

    freshSwipeTrack.addEventListener('click', (e) => {
      if (didSwipeDrag) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    updateFreshCarouselUI();
  }

  // ==========================================
  // SCROLL REVEAL & ANIMATED COUNTERS
  // ==========================================
  const revealSelectors = [
    '.section-header',
    '.product-card',
    '.category-item',
    '.spotlight-gallery',
    '.spotlight-media',
    '.spotlight-info',
    '.stockist-col',
    '.brand-roster-item',
    '.ranked-product-item',
    '.journal-card',
    '.journal-feature-card',
    '.flagship-media',
    '.flagship-details',
    '.pillar-item',
    '.capsule-card',
    '.timeline-step',
    '.about-metric-card',
    '.about-dark-card',
    '.contact-form-card',
    '.contact-info-card'
  ];

  const revealTargets = document.querySelectorAll(revealSelectors.join(', '));
  const observedRevealTargets = [];
  revealTargets.forEach((el, idx) => {
    if (el.closest('.product-swipe-track')) {
      el.classList.add('reveal-target', 'is-visible');
      el.style.transitionDelay = '0ms';
      return;
    }
    el.classList.add('reveal-target');
    // Subtle stagger within groups
    const delayMs = (idx % 4) * 70;
    el.style.transitionDelay = `${delayMs}ms`;
    observedRevealTargets.push(el);
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Clear transitionDelay after reveal so hover effects remain instant
          setTimeout(() => {
            entry.target.style.transitionDelay = '0ms';
          }, 750);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    observedRevealTargets.forEach(el => revealObserver.observe(el));
  } else {
    observedRevealTargets.forEach(el => el.classList.add('is-visible'));
  }

  // Count-up number animation (About page metrics)
  const metricCounters = document.querySelectorAll('[data-count-to]');
  if (metricCounters.length > 0 && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count-to'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1100;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const currentVal = Math.round(eased * target);
          el.textContent = `${currentVal}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.3 });

    metricCounters.forEach(el => counterObserver.observe(el));
  }

  // ==========================================
  // UNIQLO-STYLE CIRCULAR MEMBER ICON & MEMBERSHIP MODAL
  // ==========================================
  const memberTriggerBtns = document.querySelectorAll('.member-circle-btn');
  let activeMember = null;
  let memberDirectory = [];

  try {
    const savedMember = localStorage.getItem('vinculo_member');
    if (savedMember) activeMember = JSON.parse(savedMember);
    const savedDir = localStorage.getItem('vinculo_member_directory');
    if (savedDir) memberDirectory = JSON.parse(savedDir);
  } catch (e) {
    activeMember = null;
    memberDirectory = [];
  }

  function syncMemberHeaderUI() {
    memberTriggerBtns.forEach(btn => {
      const dot = btn.querySelector('.member-status-dot');
      if (activeMember) {
        btn.classList.add('is-member');
        btn.setAttribute('title', `Member: ${activeMember.name} (${activeMember.memberId})`);
        if (dot) dot.style.display = 'block';
      } else {
        btn.classList.remove('is-member');
        btn.setAttribute('title', 'Join / Akun Member');
        if (dot) dot.style.display = 'none';
      }
    });
  }
  syncMemberHeaderUI();

  if (memberTriggerBtns.length > 0 && !document.getElementById('memberModalOverlay')) {
    const memberWrap = document.createElement('div');
    memberWrap.innerHTML = `
      <div id="memberModalOverlay" class="member-modal-overlay" aria-hidden="true">
        <div class="member-modal-box" role="dialog" aria-modal="true" aria-labelledby="memberModalTitle">
          <div class="member-modal-header">
            <button type="button" id="memberModalClose" class="member-modal-close" aria-label="Tutup menu member">&times;</button>
            <div class="member-modal-eyebrow">VINCULO DE AMOR CIRCLE</div>
            <h2 id="memberModalTitle" class="member-modal-title">Membership &amp; Archive Pass</h2>
            <p class="member-modal-sub">Bergabung menjadi member untuk voucher eksklusif, akses awal koleksi baru, dan kartu member digital.</p>
          </div>

          <div class="member-modal-body">
            <!-- Guest View: Join or Sign In -->
            <div id="memberGuestView">
              <div class="member-benefits-strip">
                <div class="member-benefit-pill">
                  <strong>VINCULO10</strong>
                  <span>Voucher sambutan member</span>
                </div>
                <div class="member-benefit-pill">
                  <strong>Early Access</strong>
                  <span>Info drop &amp; restock duluan</span>
                </div>
                <div class="member-benefit-pill">
                  <strong>Priority Care</strong>
                  <span>Concierge &amp; tukar size 30 hari</span>
                </div>
              </div>

              <div class="member-tabs">
                <button type="button" class="member-tab-btn active" data-member-tab="join">Daftar Member</button>
                <button type="button" class="member-tab-btn" data-member-tab="login">Masuk Akun</button>
              </div>

              <form id="memberJoinForm">
                <div class="form-group">
                  <label class="form-label" for="memberJoinName">Nama Lengkap</label>
                  <input id="memberJoinName" type="text" class="form-control" placeholder="Contoh: Inez Eka Putri" required />
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label" for="memberJoinEmail">Email</label>
                    <input id="memberJoinEmail" type="email" class="form-control" placeholder="nama@email.com" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="memberJoinPhone">No. WhatsApp</label>
                    <input id="memberJoinPhone" type="tel" class="form-control" placeholder="08xxxxxxxxxx" required />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="memberJoinSize">Preferensi Ukuran Default</label>
                  <select id="memberJoinSize" class="form-control">
                    <option value="S">Size S — Fitted / Slim</option>
                    <option value="M" selected>Size M — Relaxed Boxy (Recommended)</option>
                    <option value="L">Size L — Oversized Drape</option>
                    <option value="XL">Size XL — Extra Oversized</option>
                  </select>
                </div>
                <button type="submit" class="member-submit-btn">Gabung Member Sekarang</button>
              </form>

              <form id="memberLoginForm" style="display: none;">
                <div class="form-group">
                  <label class="form-label" for="memberLoginId">Email atau Nomor WhatsApp Terdaftar</label>
                  <input id="memberLoginId" type="text" class="form-control" placeholder="Masukkan email atau no. WhatsApp Anda" required />
                </div>
                <button type="submit" class="member-submit-btn">Masuk ke Kartu Member</button>
              </form>
            </div>

            <!-- Logged-in Member Digital Pass View -->
            <div id="memberProfileView" style="display: none;">
              <div class="member-pass-card">
                <div class="member-pass-top">
                  <span class="member-pass-tier">Archive Circle &bull; Active Member</span>
                  <span id="memberPassId" class="member-pass-id">VDA-26-0001</span>
                </div>
                <div id="memberPassName" class="member-pass-name">Member Name</div>
                <div id="memberPassMeta" class="member-pass-meta">email &bull; phone</div>
              </div>

              <div class="member-voucher-box">
                <div>
                  <div style="font-size: 0.72rem; color: var(--text-dark-muted); text-transform: uppercase; letter-spacing: 0.08em;">Voucher Member Aktif</div>
                  <div class="member-voucher-code">VINCULO10</div>
                </div>
                <button type="button" id="copyMemberVoucherBtn" class="member-secondary-btn">Salin Kode</button>
              </div>

              <div class="member-pass-actions">
                <button type="button" id="memberWaClaimBtn" class="member-submit-btn" style="margin-top: 0;">Klaim via WhatsApp</button>
                <button type="button" id="memberLogoutBtn" class="member-secondary-btn">Keluar Akun</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(memberWrap.firstElementChild);

    const memberOverlay = document.getElementById('memberModalOverlay');
    const memberCloseBtn = document.getElementById('memberModalClose');
    const memberGuestView = document.getElementById('memberGuestView');
    const memberProfileView = document.getElementById('memberProfileView');
    const memberTabBtns = document.querySelectorAll('[data-member-tab]');
    const memberJoinForm = document.getElementById('memberJoinForm');
    const memberLoginForm = document.getElementById('memberLoginForm');
    const memberPassId = document.getElementById('memberPassId');
    const memberPassName = document.getElementById('memberPassName');
    const memberPassMeta = document.getElementById('memberPassMeta');
    const copyMemberVoucherBtn = document.getElementById('copyMemberVoucherBtn');
    const memberWaClaimBtn = document.getElementById('memberWaClaimBtn');
    const memberLogoutBtn = document.getElementById('memberLogoutBtn');

    function renderMemberModalState() {
      if (activeMember) {
        memberGuestView.style.display = 'none';
        memberProfileView.style.display = 'block';
        memberPassId.textContent = activeMember.memberId;
        memberPassName.textContent = activeMember.name;
        memberPassMeta.textContent = `${activeMember.email} • ${activeMember.phone} • Size ${activeMember.size || 'M'}`;
      } else {
        memberGuestView.style.display = 'block';
        memberProfileView.style.display = 'none';
      }
      syncMemberHeaderUI();
    }

    function openMemberModal() {
      renderMemberModalState();
      memberOverlay.classList.add('active');
      memberOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeMemberModal() {
      memberOverlay.classList.remove('active');
      memberOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    memberTriggerBtns.forEach(btn => {
      btn.addEventListener('click', openMemberModal);
    });

    memberTabBtns.forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const target = tabBtn.getAttribute('data-member-tab');
        memberTabBtns.forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        if (target === 'login') {
          memberJoinForm.style.display = 'none';
          memberLoginForm.style.display = 'block';
        } else {
          memberJoinForm.style.display = 'block';
          memberLoginForm.style.display = 'none';
        }
      });
    });

    memberJoinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('memberJoinName').value.trim();
      const email = document.getElementById('memberJoinEmail').value.trim();
      const phone = document.getElementById('memberJoinPhone').value.trim();
      const size = document.getElementById('memberJoinSize').value;
      if (!name || !email || !phone) return;

      const randomCode = String(Math.floor(1000 + Math.random() * 9000));
      const newMember = {
        memberId: `VDA-26-${randomCode}`,
        name,
        email,
        phone,
        size,
        joinedAt: new Date().toISOString()
      };

      activeMember = newMember;
      memberDirectory = memberDirectory.filter(
        m => m.email.toLowerCase() !== email.toLowerCase() && m.phone !== phone
      );
      memberDirectory.push(newMember);

      try {
        localStorage.setItem('vinculo_member', JSON.stringify(activeMember));
        localStorage.setItem('vinculo_member_directory', JSON.stringify(memberDirectory));
      } catch (err) {}

      renderMemberModalState();
      showToast(`Selamat bergabung, ${name}! Kartu member & voucher VINCULO10 aktif.`);
    });

    memberLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = document.getElementById('memberLoginId').value.trim().toLowerCase();
      if (!query) return;

      const found = memberDirectory.find(
        m => m.email.toLowerCase() === query || m.phone.toLowerCase() === query
      );

      if (found) {
        activeMember = found;
        try {
          localStorage.setItem('vinculo_member', JSON.stringify(activeMember));
        } catch (err) {}
        renderMemberModalState();
        showToast(`Selamat datang kembali, ${found.name}!`);
      } else {
        showToast('Akun belum terdaftar — silakan isi formulir Daftar Member.');
        const joinTab = document.querySelector('[data-member-tab="join"]');
        if (joinTab) joinTab.click();
        if (query.includes('@')) {
          document.getElementById('memberJoinEmail').value = query;
        } else {
          document.getElementById('memberJoinPhone').value = query;
        }
      }
    });

    copyMemberVoucherBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('VINCULO10').catch(() => {});
      }
      showToast('Kode voucher VINCULO10 berhasil disalin!');
    });

    memberWaClaimBtn.addEventListener('click', () => {
      if (!activeMember) return;
      const msg = `*VINCULO DE AMOR — Konfirmasi Member Circle*\n\n` +
        `• *Member ID:* ${activeMember.memberId}\n` +
        `• *Nama:* ${activeMember.name}\n` +
        `• *Email:* ${activeMember.email}\n` +
        `• *No. WhatsApp:* ${activeMember.phone}\n` +
        `• *Preferensi Size:* ${activeMember.size}\n` +
        `• *Voucher:* VINCULO10\n\n` +
        `Halo Concierge, saya baru bergabung sebagai Member VINCULO DE AMOR Circle.`;
      window.open(`https://wa.me/6287864530393?text=${encodeURIComponent(msg)}`, '_blank');
    });

    memberLogoutBtn.addEventListener('click', () => {
      activeMember = null;
      try {
        localStorage.removeItem('vinculo_member');
      } catch (err) {}
      renderMemberModalState();
      showToast('Anda telah keluar dari akun member.');
    });

    memberCloseBtn.addEventListener('click', closeMemberModal);
    memberOverlay.addEventListener('click', (e) => {
      if (e.target === memberOverlay) closeMemberModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && memberOverlay.classList.contains('active')) {
        closeMemberModal();
      }
    });
  }

  // Initial render
  renderCart();
  updateAllPrices();
});
