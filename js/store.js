
import {
  createInitialState,
  DISH_IMAGE_PRESETS,
  hashLocalPassword,
  IMAGES,
  OrderStatus,
  PaymentMethod,
  PrepStage,
  UserRole,
} from './data.js';

import {
  calculateTotals,
  formatCurrency,
  formatCurrentTimeLabel,
  formatEtaLabel,
  formatFullDateTimeLabel,
  formatShortDateLabel,
  isSafeImageUrl,
  makeId,
  roundMoney,
  shortenAddress,
} from './utils.js';

import {
  authApi,
  ownerApi,
  productApi,
  categoryApi,
} from './api.js';

export const STORAGE_KEY = 'foodhub_app_state_v1';

export const VALID_ROUTES = [
  '/login',
  '/register',
  '/home',
  '/menu',
  '/cart',
  '/checkout',
  '/orders',
  '/kitchen',
  '/owner',
  '/owner/orders',
  '/owner/products',
  '/owner/categories',
  '/owner/staff',
  '/owner/settings',
];

export const ROUTE_TITLES = {
  '/login': 'Login — FoodHub',
  '/register': 'Customer Registration — FoodHub',
  '/home': 'Customer Home Dashboard — FoodHub',
  '/menu': 'Customer Menu — FoodHub',
  '/cart': 'Shopping Cart — FoodHub',
  '/checkout': 'Checkout — FoodHub',
  '/orders': 'Customer Orders — FoodHub',
  '/kitchen': 'Kitchen Dashboard — FoodHub',
  '/owner': 'Owner Dashboard — FoodHub',
  '/owner/orders': 'Owner Order Management — FoodHub',
  '/owner/products': 'Owner Product Management — FoodHub',
  '/owner/categories': 'Category Management — FoodHub',
  '/owner/staff': 'Kitchen Staff Management — FoodHub',
  '/owner/settings': 'Settings — FoodHub',
};

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '').trim();

  if (!raw) return null;

  const normalized = raw.startsWith('/') ? raw : `/${raw}`;

  return VALID_ROUTES.includes(normalized) ? normalized : null;
}

export function getDefaultRouteForRole(role) {
  switch (role) {
    case UserRole.OWNER:
      return '/owner';

    case UserRole.KITCHEN:
      return '/kitchen';

    case UserRole.CUSTOMER:
    default:
      return '/home';
  }
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.orders) ||
      !parsed.settings
    ) {
      return createInitialState();
    }

    return {
      version: 1,
      users: parsed.users,
      currentUserId:
        typeof parsed.currentUserId === 'string'
          ? parsed.currentUserId
          : null,
      categories: parsed.categories,
      products: parsed.products,
      orders: parsed.orders,

      cartsByUser:
        parsed.cartsByUser &&
        typeof parsed.cartsByUser === 'object'
          ? parsed.cartsByUser
          : {},

      savedAddressesByUser:
        parsed.savedAddressesByUser &&
        typeof parsed.savedAddressesByUser === 'object'
          ? parsed.savedAddressesByUser
          : {},

      settings: parsed.settings,

      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : [],

      nextOrderSeq:
        typeof parsed.nextOrderSeq === 'number'
          ? parsed.nextOrderSeq
          : 2055,
    };
  } catch {
    return createInitialState();
  }
}

function mapAuthUser(response) {
  return {
    id: response.email,
    name: response.fullName,
    email: response.email,
    role: response.role,
    enabled: true,
    createdAt: new Date().toISOString(),
  };
}

// Convert backend product response into frontend product format.
function mapBackendProduct(product) {
  return {
    id: String(product.id),
    name: product.name || '',
    description: product.description || '',
    shortDescription: product.description || '',
    price: Number(product.price || 0),
    imageUrl: product.imageUrl || '',
    available: Boolean(product.available),
    categoryId: String(product.categoryId ?? ''),
    category: product.categoryName || '',
    rating: 4.8,
    reviewCount: 1,
    section: 'recommended',
  };
}

// Convert backend category response into frontend category format.
function mapBackendCategory(category) {
  return {
    id: String(category.id),
    name: category.name || '',
    description: category.description || '',
    imageUrl: category.imageUrl || '',
    active: category.active ?? category.isActive ?? true,
  };
}

function saveState(nextState) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nextState)
    );
  } catch {
    // Ignore storage quota issues in restricted browsers.
  }
}

function resolveGuardedRoute(requestedRoute, user) {
  if (
    requestedRoute === '/login' ||
    requestedRoute === '/register'
  ) {
    return requestedRoute;
  }

  if (!user || !user.enabled) {
    return '/login';
  }

  if (
    requestedRoute === '/kitchen' &&
    user.role !== UserRole.KITCHEN
  ) {
    return getDefaultRouteForRole(user.role);
  }

  if (
    requestedRoute.startsWith('/owner') &&
    user.role !== UserRole.OWNER
  ) {
    return getDefaultRouteForRole(user.role);
  }

  if (
    (
      requestedRoute === '/home' ||
      requestedRoute === '/menu' ||
      requestedRoute === '/cart' ||
      requestedRoute === '/checkout' ||
      requestedRoute === '/orders'
    ) &&
    user.role !== UserRole.CUSTOMER
  ) {
    return getDefaultRouteForRole(user.role);
  }

  return requestedRoute;
}

const initialState = loadState();

const savedSession = authApi.getSession();

const sessionUser =
  savedSession?.user ??
  (savedSession?.email ? mapAuthUser(savedSession) : null);

if (sessionUser) {
  initialState.users = [
    ...initialState.users.filter(
      (user) => user.email !== sessionUser.email
    ),
    sessionUser,
  ];

  initialState.currentUserId = sessionUser.id;
} else {
  initialState.currentUserId = null;
}

const initialUser =
  initialState.users.find(
    (user) => user.id === initialState.currentUserId
  ) || null;

const initialRequested =
  parseHashRoute() ||
  (
    initialUser
      ? getDefaultRouteForRole(initialUser.role)
      : '/login'
  );

const initialRoute = resolveGuardedRoute(
  initialRequested,
  initialUser
);

const listeners = new Set();
const addedTimers = new Map();
const toastTimers = new Map();

export const store = {
  state: initialState,

  route: initialRoute,

  ui: {
    menuCategoryFilter: 'All',
    menuSearchQuery: '',
    ownerSearchQuery: '',
    ownerSearchFocused: false,
    ownerOrderFilter: 'ALL',
    openPopover: null,
    mobileNavOpen: false,
    selectedOrderId: null,
    addedIds: {},
    modal: null,
    modalError: '',
    loginError: '',
    registerError: '',
    checkoutError: '',
    promoError: '',
    confirmReset: false,
    checkoutDraft: null,
    toasts: [],
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  emit(scope = 'all', detail = null) {
    for (const listener of listeners) {
      listener(scope, detail);
    }
  },

  commit(updater, scope = 'all') {
    this.state = updater(this.state);

    saveState(this.state);

    this.enforceRouteGuard(false);
    this.syncDocumentTitle();
    this.emit(scope);
  },

  init() {
    this.syncHash(this.route);
    this.syncDocumentTitle();

    window.addEventListener('hashchange', () => {
      const parsed = parseHashRoute();

      if (!parsed) return;

      const guarded = resolveGuardedRoute(
        parsed,
        this.getCurrentUser()
      );

      if (guarded !== this.route) {
        this.route = guarded;
        this.resetRouteTransientUi();
        this.syncHash(guarded);
        this.syncDocumentTitle();

        window.scrollTo({
          top: 0,
          behavior: 'auto',
        });

        this.emit('all');
      } else if (guarded !== parsed) {
        this.syncHash(guarded);
      }
    });

   window.addEventListener('storage', (e) => {
  // Another tab changed the application data
  if (e.key === STORAGE_KEY) {
    this.state = loadState();
  }

  // Another tab logged in or logged out
  if (e.key === 'foodhub_auth_session') {
    const session = authApi.getSession();

    const sessionUser =
      session?.user ??
      (session?.email ? mapAuthUser(session) : null);

    if (sessionUser) {
      this.state = {
        ...this.state,
        users: [
          ...this.state.users.filter(
            (user) => user.email !== sessionUser.email
          ),
          sessionUser,
        ],
        currentUserId: sessionUser.id,
      };
    } else {
      this.state = {
        ...this.state,
        currentUserId: null,
      };
    }
  }

  this.enforceRouteGuard(false);
  this.syncDocumentTitle();
  this.emit('all');
});
  },

  syncHash(route) {
    const expected = `#${route}`;

    if (window.location.hash !== expected) {
      window.history.replaceState(null, '', expected);
    }
  },

  syncDocumentTitle() {
    document.title =
      ROUTE_TITLES[this.route] || 'FoodHub';
  },

  enforceRouteGuard(shouldEmit = true) {
    const guarded = resolveGuardedRoute(
      this.route,
      this.getCurrentUser()
    );

    if (guarded !== this.route) {
      this.route = guarded;
      this.syncHash(guarded);
      this.syncDocumentTitle();

      if (shouldEmit) {
        this.emit('all');
      }
    }
  },

  resetRouteTransientUi() {
    this.ui.openPopover = null;
    this.ui.mobileNavOpen = false;
    this.ui.ownerSearchFocused = false;
    this.ui.loginError = '';
    this.ui.registerError = '';
    this.ui.checkoutError = '';
    this.ui.promoError = '';
    this.ui.confirmReset = false;

    if (
      this.ui.modal &&
      this.ui.modal.type !== 'order-confirmed'
    ) {
      this.ui.modal = null;
      this.ui.modalError = '';
    }

    if (this.route === '/checkout') {
      this.ensureCheckoutDraft();
    }
  },

  navigate(to) {
    if (!VALID_ROUTES.includes(to)) return;

    const guarded = resolveGuardedRoute(
      to,
      this.getCurrentUser()
    );

    this.route = guarded;

    this.resetRouteTransientUi();

    if (window.location.hash !== `#${guarded}`) {
      window.history.pushState(null, '', `#${guarded}`);
    }

    this.syncDocumentTitle();

    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });

    this.emit('all');
  },

  // Derived getters

  getCurrentUser() {
    return this.state.users.find(
      (u) => u.id === this.state.currentUserId
    ) || null;
  },

  getCartItems() {
    const user = this.getCurrentUser();

    if (!user) return [];

    const raw = this.state.cartsByUser[user.id] || [];
    const result = [];

    for (const item of raw) {
      const product = this.state.products.find(
        (p) => p.id === item.productId
      );

      if (product && item.quantity > 0) {
        result.push({
          ...item,
          product,
          lineTotal: roundMoney(
            product.price * item.quantity
          ),
        });
      }
    }

    return result;
  },

  getCartCount() {
    return this.getCartItems().reduce(
      (sum, item) => sum + item.quantity,
      0
    );
  },

  getSavedAddresses() {
    const user = this.getCurrentUser();

    if (!user) return [];

    return this.state.savedAddressesByUser[user.id] || [];
  },

  getUnreadNotificationCount() {
    return this.state.notifications.filter(
      (n) => !n.read
    ).length;
  },

  getActiveCategories() {
    return this.state.categories.filter(
      (c) => c.active
    );
  },

  getOwnerQuickResults() {
    const q = this.ui.ownerSearchQuery
      .trim()
      .toLowerCase();

    if (!q) return null;

    const matchedOrders = this.state.orders
      .filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.items.some(
            (i) => i.name.toLowerCase().includes(q)
          )
      )
      .slice(0, 3);

    const matchedProducts = this.state.products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedStaff = this.state.users
      .filter(
        (u) =>
          u.role === UserRole.KITCHEN &&
          (
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q)
          )
      )
      .slice(0, 3);

    return {
      matchedOrders,
      matchedProducts,
      matchedStaff,
      total:
        matchedOrders.length +
        matchedProducts.length +
        matchedStaff.length,
    };
  },

  ensureCheckoutDraft(forceReset = false) {
    const user = this.getCurrentUser();
    const userId = user ? user.id : null;

    if (
      !forceReset &&
      this.ui.checkoutDraft &&
      this.ui.checkoutDraft.userId === userId
    ) {
      return this.ui.checkoutDraft;
    }

    const saved = this.getSavedAddresses();
    const home = saved.find((a) => a.key === 'home');

    this.ui.checkoutDraft = {
      userId,
      preset: home ? 'home' : 'new',
      recipientName: home
        ? home.recipientName
        : user
          ? user.name
          : '',
      phone: home ? home.phone : '',
      street: home ? home.street : '',
      city: home ? home.city : '',
      state: home ? home.state : '',
      pin: home ? home.pin : '',
      instructions: home
        ? home.instructions || ''
        : '',
      paymentMethod: PaymentMethod.UPI,
      promoInput: '',
      promoApplied: false,
    };

    return this.ui.checkoutDraft;
  },

  // Toasts

  showToast(message, tone = 'success') {
    const id = makeId('toast');

    this.ui.toasts = [
      ...this.ui.toasts.slice(-3),
      { id, message, tone },
    ];

    this.emit('toasts');

    const timer = window.setTimeout(() => {
      toastTimers.delete(id);
      this.dismissToast(id);
    }, 3200);

    toastTimers.set(id, timer);
  },

  dismissToast(id) {
    if (toastTimers.has(id)) {
      window.clearTimeout(toastTimers.get(id));
      toastTimers.delete(id);
    }

    const next = this.ui.toasts.filter(
      (t) => t.id !== id
    );

    if (next.length !== this.ui.toasts.length) {
      this.ui.toasts = next;
      this.emit('toasts');
    }
  },

  // Modal & Popover helpers

  openModal(type, payload = null) {
    this.ui.openPopover = null;
    this.ui.modal = { type, payload };
    this.ui.modalError = '';
    this.emit('modal');
  },

  closeModal() {
    if (!this.ui.modal) return;

    this.ui.modal = null;
    this.ui.modalError = '';
    this.emit('modal');
  },

  setPopover(name) {
    this.ui.openPopover =
      this.ui.openPopover === name ? null : name;

    this.emit('popovers');
  },

  closePopovers() {
    let changed = false;

    if (this.ui.openPopover !== null) {
      this.ui.openPopover = null;
      changed = true;
    }

    if (this.ui.ownerSearchFocused) {
      this.ui.ownerSearchFocused = false;
      this.emit('owner-search');
    }

    if (changed) {
      this.emit('popovers');
    }
  },

  // AUTH: Login using Spring Boot backend

  async login(email, password) {
    const normalized = String(email || '')
      .trim()
      .toLowerCase();

    if (!normalized || !password) {
      return {
        ok: false,
        error: 'Please enter your email and password.',
      };
    }

    try {
      const response = await authApi.login(
        normalized,
        password
      );

      const user = mapAuthUser(response);

      this.ui.ownerSearchQuery = '';
      this.ui.selectedOrderId = null;
      this.ui.checkoutDraft = null;

      this.commit(
        (prev) => ({
          ...prev,
          users: [
            ...prev.users.filter(
              (u) => u.email !== user.email
            ),
            user,
          ],
          currentUserId: user.id,
        }),
        'none'
      );

      this.navigate(
        getDefaultRouteForRole(user.role)
      );

      this.showToast(
        `Welcome back, ${user.name}!`
      );

      return { ok: true };

    } catch (error) {
      return {
        ok: false,
        error: error.message || 'Login failed.',
      };
    }
  },

  // AUTH: Register customer using Spring Boot backend

  async registerCustomer(name, email, password) {
    const fullName = String(name || '').trim();

    const normalized = String(email || '')
      .trim()
      .toLowerCase();

    if (fullName.length < 2) {
      return {
        ok: false,
        error: 'Please enter your full name.',
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return {
        ok: false,
        error: 'Please enter a valid email.',
      };
    }

    if (!password || password.length < 8) {
      return {
        ok: false,
        error: 'Password must contain at least 8 characters.',
      };
    }

    try {
      const response = await authApi.register(
        fullName,
        normalized,
        password
      );

      const user = mapAuthUser(response);

      this.ui.selectedOrderId = null;
      this.ui.checkoutDraft = null;

      this.commit(
        (prev) => ({
          ...prev,
          users: [
            ...prev.users.filter(
              (u) => u.email !== user.email
            ),
            user,
          ],
          currentUserId: user.id,
        }),
        'none'
      );

      this.navigate(
        getDefaultRouteForRole(user.role)
      );

      this.showToast(
        `Welcome to FoodHub, ${user.name}!`
      );

      return { ok: true };

    } catch (error) {
      return {
        ok: false,
        error: error.message || 'Registration failed.',
      };
    }
  },

  logout() {
    authApi.logout();

    this.ui.ownerSearchQuery = '';
    this.ui.openPopover = null;
    this.ui.mobileNavOpen = false;
    this.ui.modal = null;
    this.ui.selectedOrderId = null;
    this.ui.checkoutDraft = null;

    this.commit(
      (prev) => ({
        ...prev,
        currentUserId: null,
      }),
      'none'
    );

    this.navigate('/login');

    this.showToast(
      'You have been signed out.',
      'info'
    );
  },

  // Cart

  addToCart(productId, quantity = 1) {
    const user = this.getCurrentUser();

    if (!user) {
      this.navigate('/login');
      return false;
    }

    const product = this.state.products.find(
      (p) => p.id === productId
    );

    if (!product || !product.available) {
      this.showToast(
        'This dish is currently unavailable.',
        'error'
      );

      return false;
    }

    this.commit((prev) => {
      const existing =
        prev.cartsByUser[user.id] || [];

      const found = existing.find(
        (c) => c.productId === productId
      );

      const nextCart = found
        ? existing.map((c) =>
            c.productId === productId
              ? {
                  ...c,
                  quantity: Math.min(
                    20,
                    c.quantity + quantity
                  ),
                }
              : c
          )
        : [
            ...existing,
            {
              productId,
              quantity: Math.min(20, quantity),
            },
          ];

      return {
        ...prev,
        cartsByUser: {
          ...prev.cartsByUser,
          [user.id]: nextCart,
        },
      };
    }, 'none');

    this.ui.addedIds[productId] = true;

    this.emit('cart-add', { productId });

    if (addedTimers.has(productId)) {
      window.clearTimeout(
        addedTimers.get(productId)
      );
    }

    const timer = window.setTimeout(() => {
      addedTimers.delete(productId);
      this.ui.addedIds[productId] = false;

      this.emit('cart-add', { productId });
    }, 900);

    addedTimers.set(productId, timer);

    return true;
  },

  updateCartQuantity(productId, delta) {
    const user = this.getCurrentUser();

    if (!user) return;

    this.commit((prev) => {
      const existing =
        prev.cartsByUser[user.id] || [];

      const nextCart = existing.map((c) =>
        c.productId === productId
          ? {
              ...c,
              quantity: Math.max(
                1,
                Math.min(20, c.quantity + delta)
              ),
            }
          : c
      );

      return {
        ...prev,
        cartsByUser: {
          ...prev.cartsByUser,
          [user.id]: nextCart,
        },
      };
    });
  },

  removeFromCart(productId) {
    const user = this.getCurrentUser();

    if (!user) return;

    this.commit((prev) => {
      const existing =
        prev.cartsByUser[user.id] || [];

      return {
        ...prev,
        cartsByUser: {
          ...prev.cartsByUser,
          [user.id]: existing.filter(
            (c) => c.productId !== productId
          ),
        },
      };
    });
  },

  // Orders

  placeOrder({ address, paymentMethod, promoCode }) {
    const user = this.getCurrentUser();

    if (!user) {
      return {
        ok: false,
        error: 'Please sign in to place an order.',
      };
    }

    if (!this.state.settings.acceptingOrders) {
      return {
        ok: false,
        error:
          'The kitchen is temporarily paused for new orders. Please try again shortly.',
      };
    }

    const cartItems = this.getCartItems();

    if (cartItems.length === 0) {
      return {
        ok: false,
        error: 'Your shopping cart is empty.',
      };
    }

    const unavailable = cartItems.find(
      (i) => !i.product.available
    );

    if (unavailable) {
      return {
        ok: false,
        error:
          `${unavailable.product.name} is now sold out. Please remove it from your cart.`,
      };
    }

    if (
      !String(address.recipientName || '').trim() ||
      !String(address.phone || '').trim() ||
      !String(address.street || '').trim() ||
      !String(address.city || '').trim() ||
      !String(address.state || '').trim() ||
      !String(address.pin || '').trim()
    ) {
      return {
        ok: false,
        error: 'Please complete all required delivery address fields.',
      };
    }

    const normalizedPromo = String(promoCode || '')
      .trim()
      .toUpperCase();

    const expectedPromo = String(
      this.state.settings.promoCode || ''
    )
      .trim()
      .toUpperCase();

    const promoApplied = Boolean(
      normalizedPromo &&
      expectedPromo &&
      normalizedPromo === expectedPromo
    );

    const totals = calculateTotals(
      cartItems.map((c) => ({
        price: c.product.price,
        quantity: c.quantity,
      })),
      this.state.settings,
      promoApplied
    );

    const now = new Date();
    const timeLabel = formatCurrentTimeLabel(now);
    const seq = this.state.nextOrderSeq;
    const orderNumber = `#FH-${seq}`;

    const newOrder = {
      id: `ord-${seq}-${Date.now().toString(36)}`,
      orderNumber,
      customerId: user.id,
      customerName: user.name,

      items: cartItems.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        price: c.product.price,
        quantity: c.quantity,
      })),

      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: promoApplied
        ? normalizedPromo
        : undefined,
      deliveryFee: totals.deliveryFee,
      tax: totals.tax,
      total: totals.total,

      address: {
        recipientName: address.recipientName.trim(),
        phone: address.phone.trim(),
        street: address.street.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pin: address.pin.trim(),
        instructions: address.instructions
          ? address.instructions.trim() || undefined
          : undefined,
      },

      shortAddress: shortenAddress(address.street),
      paymentMethod: paymentMethod || PaymentMethod.UPI,
      status: OrderStatus.PLACED,
      estimatedArrival: formatEtaLabel(now, 30),
      placedDateLabel: formatShortDateLabel(now),
      placedTimeLabel: timeLabel,
      placedFullLabel: formatFullDateTimeLabel(now),
      isToday: true,

      timestamps: {
        placedAt: timeLabel,
      },
    };

    const notif = {
      id: makeId('notif'),
      title: `New order ${orderNumber}`,
      message:
        `${user.name} placed an order (${formatCurrency(totals.total)}) awaiting review.`,
      timeLabel: 'Just now',
      read: false,
      orderId: newOrder.id,
    };

    this.commit((prev) => ({
      ...prev,
      orders: [
        newOrder,
        ...prev.orders,
      ],
      cartsByUser: {
        ...prev.cartsByUser,
        [user.id]: [],
      },
      notifications: [
        notif,
        ...prev.notifications,
      ].slice(0, 20),
      nextOrderSeq: prev.nextOrderSeq + 1,
    }), 'all');

    this.ensureCheckoutDraft(true);

    return {
      ok: true,
      order: newOrder,
    };
  },

  acceptOrder(orderId) {
    const target = this.state.orders.find(
      (o) => o.id === orderId
    );

    if (!target || target.status !== OrderStatus.PLACED) {
      return;
    }

    const nowLabel = formatCurrentTimeLabel();

    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.ACCEPTED,
              timestamps: {
                ...o.timestamps,
                acceptedAt: nowLabel,
              },
            }
          : o
      ),

      notifications: prev.notifications.map((n) =>
        n.orderId === orderId
          ? { ...n, read: true }
          : n
      ),
    }));

    this.showToast(
      `Order ${target.orderNumber} accepted and sent to kitchen.`
    );
  },

  rejectOrder(orderId, reason) {
    const trimmed = String(reason || '').trim();

    if (trimmed.length < 4) {
      return {
        ok: false,
        error: 'Please enter a brief rejection reason for the customer.',
      };
    }

    const target = this.state.orders.find(
      (o) => o.id === orderId
    );

    if (!target || target.status !== OrderStatus.PLACED) {
      return {
        ok: false,
        error: 'Only pending orders can be rejected.',
      };
    }

    const nowLabel = formatCurrentTimeLabel();

    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.REJECTED,
              rejectionReason: trimmed,
              timestamps: {
                ...o.timestamps,
                rejectedAt: nowLabel,
              },
            }
          : o
      ),

      notifications: prev.notifications.map((n) =>
        n.orderId === orderId
          ? { ...n, read: true }
          : n
      ),
    }));

    this.showToast(
      `Order ${target.orderNumber} rejected.`,
      'info'
    );

    return { ok: true };
  },

  startPreparingOrder(orderId) {
    const target = this.state.orders.find(
      (o) => o.id === orderId
    );

    if (!target || target.status !== OrderStatus.ACCEPTED) {
      return;
    }

    const nowLabel = formatCurrentTimeLabel();

    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.PREPARING,
              prepStage: PrepStage.ON_STOVE,
              timestamps: {
                ...o.timestamps,
                preparingAt: nowLabel,
              },
            }
          : o
      ),
    }));

    this.showToast(
      `Started preparing ${target.orderNumber}.`,
      'info'
    );
  },

  toggleOrderPrepStage(orderId) {
    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) => {
        if (
          o.id !== orderId ||
          o.status !== OrderStatus.PREPARING
        ) {
          return o;
        }

        return {
          ...o,
          prepStage:
            o.prepStage === PrepStage.PLATING
              ? PrepStage.ON_STOVE
              : PrepStage.PLATING,
        };
      }),
    }));
  },

  markOrderReady(orderId) {
    const target = this.state.orders.find(
      (o) => o.id === orderId
    );

    if (!target || target.status !== OrderStatus.PREPARING) {
      return;
    }

    const nowLabel = formatCurrentTimeLabel();

    const notif = {
      id: makeId('notif'),
      title: `Order ${target.orderNumber} ready`,
      message:
        `Kitchen marked ${target.customerName}’s order ready for pickup.`,
      timeLabel: 'Just now',
      read: false,
      orderId: target.id,
    };

    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.READY,
              timestamps: {
                ...o.timestamps,
                readyAt: nowLabel,
              },
            }
          : o
      ),

      notifications: [
        notif,
        ...prev.notifications,
      ].slice(0, 20),
    }));

    this.showToast(
      `Order ${target.orderNumber} marked ready for pickup.`
    );
  },

  completeOrder(orderId) {
    const target = this.state.orders.find(
      (o) => o.id === orderId
    );

    if (!target || target.status !== OrderStatus.READY) {
      return;
    }

    const nowLabel = formatCurrentTimeLabel();

    this.commit((prev) => ({
      ...prev,

      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: OrderStatus.COMPLETED,
              timestamps: {
                ...o.timestamps,
                completedAt: nowLabel,
              },
            }
          : o
      ),

      notifications: prev.notifications.map((n) =>
        n.orderId === orderId
          ? { ...n, read: true }
          : n
      ),
    }));

    this.showToast(
      `Order ${target.orderNumber} marked completed.`
    );
  },

 
  // =====================================================
  // PRODUCTS - CONNECTED TO SPRING BOOT BACKEND
  // =====================================================

  async loadOwnerProducts() {
    try {
      const [productsResponse, categoriesResponse] =
        await Promise.all([
          productApi.getAllProducts(),
          categoryApi.getCategories(),
        ]);

      if (!Array.isArray(productsResponse)) {
        throw new Error('Invalid products response from server.');
      }

      if (!Array.isArray(categoriesResponse)) {
        throw new Error('Invalid categories response from server.');
      }

      const products = productsResponse.map(mapBackendProduct);
      const categories = categoriesResponse.map(mapBackendCategory);

      this.commit((prev) => ({
        ...prev,
        products,
        categories,
      }), 'owner-table');

      return { ok: true };

    } catch (error) {
      console.error('Failed to load owner products:', error);

      this.showToast(
        error.message || 'Could not load products.',
        'error'
      );

      return {
        ok: false,
        error: error.message || 'Could not load products.',
      };
    }
  },

  async saveProduct(data) {
    const name = String(data.name || '').trim();
    const description = String(data.description || '').trim();
    const price = Number(data.price);
    const categoryId = Number(data.categoryId);
    const imageFile = data.imageFile;

    if (name.length < 2) {
      return { ok: false, error: 'Product name is required.' };
    }

    if (description.length < 6) {
      return {
        ok: false,
        error: 'Please add a short description for this dish.',
      };
    }

    if (!Number.isFinite(price) || price <= 0 || price > 999999) {
      return {
        ok: false,
        error: 'Please enter a valid product price.',
      };
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return {
        ok: false,
        error: 'Please select a valid category.',
      };
    }

    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      return {
        ok: false,
        error: 'Image size must not exceed 5 MB.',
      };
    }

    if (
      imageFile &&
      !['image/jpeg', 'image/png', 'image/webp'].includes(imageFile.type)
    ) {
      return {
        ok: false,
        error: 'Only JPG, PNG and WEBP images are allowed.',
      };
    }

    // Find the existing product when editing.
    const existingProduct = data.id
      ? this.state.products.find(
          (product) => String(product.id) === String(data.id)
        )
      : null;

    if (data.id && !existingProduct) {
      return {
        ok: false,
        error: 'Product not found. Please reload the products page.',
      };
    }

    // Preserve the existing image URL unless a new image is uploaded.
    const productData = {
      name,
      description,
      price: roundMoney(price),
      imageUrl: existingProduct?.imageUrl || null,
      categoryId,
    };

    try {
      let savedProduct;

      if (data.id) {
        savedProduct = await productApi.updateProduct(
          Number(data.id),
          productData
        );
      } else {
        savedProduct = await productApi.createProduct(productData);
      }

      if (!savedProduct?.id) {
        throw new Error('Server did not return the saved product ID.');
      }

      // Upload image to Cloudinary through Spring Boot.
      if (imageFile) {
        savedProduct = await productApi.uploadProductImage(
          Number(savedProduct.id),
          imageFile
        );
      }

      // Synchronize availability with the backend.
      if (
        typeof data.available === 'boolean' &&
        Boolean(savedProduct.available) !== data.available
      ) {
        await productApi.updateAvailability(
          Number(savedProduct.id),
          data.available
        );
      }

      // Reload products from MySQL.
      const refreshResult = await this.loadOwnerProducts();

      if (!refreshResult.ok) {
        return {
          ok: false,
          error: 'Product was saved, but the product list could not be refreshed. Reload the page.',
        };
      }

      this.showToast(
        data.id
          ? `Updated ${name}.`
          : `Added ${name} to the menu.`
      );

      return { ok: true };

    } catch (error) {
      console.error('Failed to save product:', error);

      // Refresh in case the product was created before
      // the image upload or another operation failed.
      await this.loadOwnerProducts();

      return {
        ok: false,
        error: error.message || 'Could not save product.',
      };
    }
  },

  async toggleProductAvailability(productId) {
    const target = this.state.products.find(
      (product) => String(product.id) === String(productId)
    );

    if (!target) {
      this.showToast('Product not found.', 'error');

      return {
        ok: false,
        error: 'Product not found.',
      };
    }

    const nextAvailable = !target.available;

    try {
      await productApi.updateAvailability(
        Number(productId),
        nextAvailable
      );

      const refreshResult = await this.loadOwnerProducts();

      if (!refreshResult.ok) {
        return refreshResult;
      }

      this.showToast(
        nextAvailable
          ? `${target.name} is now available.`
          : `${target.name} marked disabled.`,
        'info'
      );

      return { ok: true };

    } catch (error) {
      console.error('Failed to update product availability:', error);

      this.showToast(
        error.message || 'Could not update product availability.',
        'error'
      );

      return {
        ok: false,
        error: error.message || 'Could not update availability.',
      };
    }
  },


  // =====================================================
  // CATEGORIES
  // =====================================================

  saveCategory(data) {
    const name = String(data.name || '').trim();

    const description = String(
      data.description || ''
    ).trim();

    if (name.length < 2) {
      return {
        ok: false,
        error: 'Category name is required.',
      };
    }

    if (description.length < 4) {
      return {
        ok: false,
        error: 'Please add a short description.',
      };
    }

    const duplicate = this.state.categories.find(
      (c) =>
        c.name.toLowerCase() === name.toLowerCase() &&
        c.id !== data.id
    );

    if (duplicate) {
      return {
        ok: false,
        error: 'A category with that name already exists.',
      };
    }

    if (data.id) {
      const previous = this.state.categories.find(
        (c) => c.id === data.id
      );

      this.commit((prev) => ({
        ...prev,

        categories: prev.categories.map((c) =>
          c.id === data.id
            ? { ...c, name, description }
            : c
        ),

        products:
          previous && previous.name !== name
            ? prev.products.map((p) =>
                p.category === previous.name
                  ? { ...p, category: name }
                  : p
              )
            : prev.products,
      }));

      this.showToast(
        `Updated category "${name}".`
      );

    } else {
      const preset =
        DISH_IMAGE_PRESETS[
          this.state.categories.length %
          DISH_IMAGE_PRESETS.length
        ];

      const created = {
        id: makeId('cat'),
        name,
        description,
        imageUrl: preset.url,
        active: true,
      };

      this.commit((prev) => ({
        ...prev,
        categories: [
          ...prev.categories,
          created,
        ],
      }));

      this.showToast(
        `Added category "${name}".`
      );
    }

    return { ok: true };
  },

  toggleCategoryActive(categoryId) {
    const target = this.state.categories.find(
      (c) => c.id === categoryId
    );

    if (!target) return;

    const nextActive = !target.active;

    this.commit((prev) => ({
      ...prev,

      categories: prev.categories.map((c) =>
        c.id === categoryId
          ? { ...c, active: nextActive }
          : c
      ),
    }));

    this.showToast(
      nextActive
        ? `Activated "${target.name}".`
        : `Deactivated "${target.name}".`,
      'info'
    );
  },

  // =====================================================
  // KITCHEN STAFF
  // =====================================================

  async createKitchenStaff(data) {
    const name = String(data.name || '').trim();

    const email = String(data.email || '')
      .trim()
      .toLowerCase();

    const password = String(data.password || '');

    if (name.length < 2) {
      return {
        ok: false,
        error: 'Staff full name is required.',
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        ok: false,
        error: 'Please enter a valid email address.',
      };
    }

    if (password.length < 8) {
      return {
        ok: false,
        error: 'Password must contain at least 8 characters.',
      };
    }

    try {
      const response = await ownerApi.createKitchenStaff(
        name,
        email,
        password
      );

      const staff = {
        id: String(response.id),
        name: response.fullName,
        email: response.email,
        role: response.role,
        enabled: true,
        createdAt: new Date().toISOString(),
      };

      this.commit((prev) => ({
        ...prev,

        users: [
          ...prev.users.filter(
            (u) => u.email !== staff.email
          ),
          staff,
        ],
      }));

      this.showToast(
        `Created kitchen account for ${name}.`
      );

      return { ok: true };

    } catch (error) {
      return {
        ok: false,
        error:
          error.message ||
          'Could not create kitchen staff account.',
      };
    }
  },

  toggleStaffEnabled(userId) {
    const target = this.state.users.find(
      (u) =>
        u.id === userId &&
        u.role === UserRole.KITCHEN
    );

    if (!target) return;

    const nextEnabled = !target.enabled;

    this.commit((prev) => ({
      ...prev,

      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              enabled: nextEnabled,
              shiftLabel: nextEnabled
                ? 'Lunch Service'
                : 'Off Shift',
            }
          : u
      ),
    }));

    this.showToast(
      nextEnabled
        ? `Enabled ${target.name}.`
        : `Disabled ${target.name}.`,
      'info'
    );
  },

  // =====================================================
  // SETTINGS & NOTIFICATIONS
  // =====================================================

  updateSettings(next) {
    this.commit((prev) => ({
      ...prev,

      settings: {
        ...next,

        promoCode: String(next.promoCode || '')
          .trim()
          .toUpperCase(),

        deliveryFee: Math.max(
          0,
          roundMoney(Number(next.deliveryFee) || 0)
        ),

        taxRatePercent: Math.max(
          0,
          Math.min(
            30,
            roundMoney(
              Number(next.taxRatePercent) || 0
            )
          )
        ),

        promoDiscountPercent: Math.max(
          0,
          Math.min(
            75,
            roundMoney(
              Number(next.promoDiscountPercent) || 0
            )
          )
        ),
      },
    }));

    this.showToast('Restaurant settings saved.');
  },

  markNotificationRead(id) {
    this.commit((prev) => ({
      ...prev,

      notifications: prev.notifications.map((n) =>
        n.id === id
          ? { ...n, read: true }
          : n
      ),
    }), 'popovers');
  },

  markAllNotificationsRead() {
    this.commit((prev) => ({
      ...prev,

      notifications: prev.notifications.map((n) => ({
        ...n,
        read: true,
      })),
    }), 'popovers');
  },

  resetDemoData() {
    const fresh = createInitialState();

    const user = this.getCurrentUser();

    const keepOwner =
      user && user.role === UserRole.OWNER;

    this.ui.ownerSearchQuery = '';
    this.ui.menuCategoryFilter = 'All';
    this.ui.menuSearchQuery = '';
    this.ui.ownerOrderFilter = 'ALL';
    this.ui.selectedOrderId = null;
    this.ui.confirmReset = false;
    this.ui.checkoutDraft = null;

    this.commit(() =>
      keepOwner
        ? {
            ...fresh,
            currentUserId: 'usr-owner-rohan',
          }
        : fresh
    );

    this.showToast(
      'Demo data restored to defaults.',
      'info'
    );
  },
};
