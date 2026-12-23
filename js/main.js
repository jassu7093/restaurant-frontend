import {
  renderAlert,
  renderCustomerProfilePopover,
  renderKitchenPortalPopover,
  renderOwnerDrawer,
  renderOwnerNotifPopover,
  renderOwnerProfilePopover,
  renderOwnerSearchPopover,
  renderToastsHtml,
} from './components.js';
import { UserRole } from './data.js';
import { renderActiveModal } from './modals.js';
import {
  renderCheckoutPage,
  renderCheckoutSummary,
  renderCustomerHomePage,
  renderCustomerMenuPage,
  renderCustomerOrdersPage,
  renderLoginPage,
  renderMenuGrid,
  renderRegisterPage,
  renderShoppingCartPage,
} from './pages-customer.js';
import {
  renderKitchenDashboardPage,
  renderOwnerCategoriesPage,
  renderOwnerCategoriesTable,
  renderOwnerDashboardPage,
  renderOwnerOrdersPage,
  renderOwnerOrdersTable,
  renderOwnerProductsPage,
  renderOwnerProductsTable,
  renderOwnerSettingsPage,
  renderOwnerStaffPage,
  renderOwnerStaffTable,
} from './pages-ops.js';
import { authApi } from './api.js';
import { store } from './store.js';
import { formatCurrentTimeLabel, getInitials } from './utils.js';

const appRoot = document.getElementById('app-root');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

function renderCurrentRouteHtml() {
  const user = store.getCurrentUser();
  const route = store.route;

  if (route === '/login') return renderLoginPage();
  if (route === '/register') return renderRegisterPage();
  if (!user || !user.enabled) return renderLoginPage();

  if (user.role === UserRole.KITCHEN) {
    return renderKitchenDashboardPage();
  }

  if (user.role === UserRole.OWNER) {
    switch (route) {
      case '/owner/orders':
        return renderOwnerOrdersPage();
      case '/owner/products':
        return renderOwnerProductsPage();
      case '/owner/categories':
        return renderOwnerCategoriesPage();
      case '/owner/staff':
        return renderOwnerStaffPage();
      case '/owner/settings':
        return renderOwnerSettingsPage();
      case '/owner':
      default:
        return renderOwnerDashboardPage();
    }
  }

  switch (route) {
    case '/menu':
      return renderCustomerMenuPage();
    case '/cart':
      return renderShoppingCartPage();
    case '/checkout':
      return renderCheckoutPage();
    case '/orders':
      return renderCustomerOrdersPage();
    case '/home':
    default:
      return renderCustomerHomePage();
  }
}

function syncBodyScrollLock() {
  const locked = Boolean(store.ui.modal || store.ui.mobileNavOpen);
  document.body.classList.toggle('modal-open', locked);
}

function renderPopovers() {
  const custSlot = document.getElementById('customer-profile-popover-slot');
  if (custSlot) custSlot.innerHTML = renderCustomerProfilePopover();

  const kitchenSlot = document.getElementById('kitchen-portal-popover-slot');
  if (kitchenSlot) kitchenSlot.innerHTML = renderKitchenPortalPopover();

  const notifSlot = document.getElementById('owner-notif-popover-slot');
  if (notifSlot) notifSlot.innerHTML = renderOwnerNotifPopover();

  const profileSlot = document.getElementById('owner-profile-popover-slot');
  if (profileSlot) profileSlot.innerHTML = renderOwnerProfilePopover();

  const unread = store.getUnreadNotificationCount();
  const notifDot = document.getElementById('owner-notif-dot');
  if (notifDot) notifDot.classList.toggle('hidden', unread === 0);

  const notifBtn = document.getElementById('owner-notif-btn');
  if (notifBtn) {
    notifBtn.setAttribute('aria-label', unread > 0 ? `Notifications, ${unread} unread` : 'Notifications');
  }

  document.querySelectorAll('[data-action="toggle-popover"]').forEach((btn) => {
    const name = btn.getAttribute('data-popover');
    btn.setAttribute('aria-expanded', store.ui.openPopover === name ? 'true' : 'false');
  });
}

function renderOwnerSearchSlot() {
  const slot = document.getElementById('owner-search-popover-slot');
  if (slot) slot.innerHTML = renderOwnerSearchPopover();
}

function renderOwnerTableSlot() {
  const slot = document.getElementById('owner-table-slot');
  if (!slot) return;
  switch (store.route) {
    case '/owner/orders':
      slot.innerHTML = renderOwnerOrdersTable();
      break;
    case '/owner/products':
      slot.innerHTML = renderOwnerProductsTable();
      break;
    case '/owner/categories':
      slot.innerHTML = renderOwnerCategoriesTable();
      break;
    case '/owner/staff':
      slot.innerHTML = renderOwnerStaffTable();
      break;
    default:
      break;
  }
}

function renderModal() {
  if (!modalRoot) return;
  modalRoot.innerHTML = renderActiveModal();
  syncBodyScrollLock();
}

function renderToasts() {
  if (!toastRoot) return;
  toastRoot.innerHTML = renderToastsHtml();
}

function updateCartAddFeedback(productId) {
  const count = store.getCartCount();
  const badge = document.getElementById('header-cart-badge');
  if (badge) badge.textContent = String(count);

  const cartBtn = document.getElementById('header-cart-btn');
  if (cartBtn) {
    cartBtn.setAttribute('aria-label', `Shopping cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  }

  const menuCount = document.getElementById('menu-cart-count');
  if (menuCount) menuCount.textContent = String(count);

  if (!productId) return;
  const isAdded = Boolean(store.ui.addedIds[productId]);
  document.querySelectorAll(`[data-add-btn="${CSS.escape(productId)}"]`).forEach((btn) => {
    const icon = btn.querySelector('.material-symbols-outlined');
    const label = btn.querySelector('span:last-child');
    if (icon) icon.textContent = isAdded ? 'check' : 'add_shopping_cart';
    if (label) label.textContent = isAdded ? 'Added!' : 'Add to Cart';
  });
}


let ownerProductsLoaded = false;
let ownerProductsLoading = false;

async function loadOwnerProductsIfNeeded() {
  const user = store.getCurrentUser();

  if (
    store.route !== '/owner/products' ||
    !user ||
    user.role !== UserRole.OWNER ||
    ownerProductsLoaded ||
    ownerProductsLoading
  ) {
    return;
  }

  ownerProductsLoading = true;

  try {
    const result = await store.loadOwnerProducts();

    if (result.ok) {
      ownerProductsLoaded = true;
    }
  } catch (error) {
    console.error('Could not load owner products:', error);
  } finally {
    ownerProductsLoading = false;
  }
}

function renderApp() {
  if (!appRoot) return;

  appRoot.innerHTML = renderCurrentRouteHtml();

  renderModal();
  renderToasts();
  syncBodyScrollLock();

  void loadOwnerProductsIfNeeded();
}


// function renderApp() {
//   if (!appRoot) return;
//   appRoot.innerHTML = renderCurrentRouteHtml();
//   renderModal();
//   renderToasts();
//   syncBodyScrollLock();
// }

function setInlineError(slotId, message, asAlert = false) {
  const el = document.getElementById(slotId);
  if (!el) return;

  if (asAlert) {
    el.innerHTML = renderAlert(message);
  } else {
    el.textContent = message || '';
    el.classList.toggle('hidden', !message);
  }
}


// Update forgot password modal
function updateForgotModal(step, email, otp = null) {
  store.ui.modal = {
    type: 'forgot',
    payload: {
      step,
      email,
      otp,
    },
  };

  store.emit('modal');
}


// Handle forgot password actions


async function handleForgotPasswordAction(action, button) {
  const showError = (message) => {
    setInlineError('modal-error-slot', message);
  };

  button.disabled = true;
  button.textContent = 'Please wait...';

  try {
    if (action === 'forgot-send-otp') {
      const email = document.getElementById('forgot-email')?.value.trim();

      if (!email) {
        showError('Please enter your email address.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('Please enter a valid email address.');
        return;
      }

      await authApi.forgotPassword(email);

      updateForgotModal('otp', email);

      showError(
        'If your account exists, an OTP will be sent to your email.'
      );

      return;
    }

    if (action === 'forgot-verify-otp') {
      const otp = document.getElementById('forgot-otp')?.value.trim();
      const email = store.ui.modal?.payload?.email;

      if (!otp || !/^\d{6}$/.test(otp)) {
        showError('Please enter a valid six-digit OTP.');
        return;
      }

      await authApi.verifyOtp(email, otp);

      updateForgotModal('reset', email, otp);
      return;
    }

    if (action === 'forgot-reset-password') {
      const email = store.ui.modal?.payload?.email;
      const otp = store.ui.modal?.payload?.otp;

      const newPassword =
        document.getElementById('forgot-new-password')?.value || '';

      const confirmPassword =
        document.getElementById('forgot-confirm-password')?.value || '';

      if (newPassword.length < 8) {
        showError('Password must contain at least 8 characters.');
        return;
      }

      if (newPassword !== confirmPassword) {
        showError('Passwords do not match.');
        return;
      }

      await authApi.resetPassword(
        email,
        otp,
        newPassword,
        confirmPassword
      );

      store.closeModal();

      window.alert(
        'Password reset successfully! Please log in with your new password.'
      );
    }
  } catch (error) {
    showError(error.message || 'Something went wrong. Please try again.');
  } finally {
    if (button.isConnected) {
      button.disabled = false;

      button.textContent =
        action === 'forgot-send-otp'
          ? 'Send OTP'
          : action === 'forgot-verify-otp'
            ? 'Verify OTP'
            : 'Reset Password';
    }
  }
}


// async function handleForgotPasswordAction(action, button) {
//   const showError = (message) => {
//     setInlineError('modal-error-slot', message);
//   };

//   button.disabled = true;
//   button.textContent = 'Please wait...';

//   try {
//     if (action === 'forgot-send-otp') {
//       const email = document.getElementById('forgot-email')?.value.trim();
// if (!email) {
//   showError('Please enter your email address.');
//   return;
// }

// // Validate email format
// if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//   showError('Please enter a valid email address.');
//   return;
// }

// const response = await authApi.forgotPassword(email);

// showError(
//   response.message ||
//   'If your account exists, an OTP will be sent to your email.'
// );

// updateForgotModal('otp', email);
//       return;
//     }

//     if (action === 'forgot-verify-otp') {
//       const otp = document.getElementById('forgot-otp')?.value.trim();
//       const email = store.ui.modal?.payload?.email;

//       if (!otp || !/^\d{6}$/.test(otp)) {
//         showError('Please enter a valid six-digit OTP.');
//         return;
//       }

//       await authApi.verifyOtp(email, otp);

//       updateForgotModal('reset', email, otp);
//       return;
//     }

//     if (action === 'forgot-reset-password') {
//       const email = store.ui.modal?.payload?.email;
//       const otp = store.ui.modal?.payload?.otp;

//       const newPassword =
//         document.getElementById('forgot-new-password')?.value || '';

//       const confirmPassword =
//         document.getElementById('forgot-confirm-password')?.value || '';

//       if (newPassword.length < 8) {
//         showError('Password must contain at least 8 characters.');
//         return;
//       }

//       if (newPassword !== confirmPassword) {
//         showError('Passwords do not match.');
//         return;
//       }

//       await authApi.resetPassword(
//         email,
//         otp,
//         newPassword,
//         confirmPassword
//       );

//       store.closeModal();

//       window.alert(
//         'Password reset successfully! Please log in with your new password.'
//       );
//     }
//   } catch (error) {
//     showError(error.message || 'Something went wrong. Please try again.');
//   } finally {
//     if (button.isConnected) {
//       button.disabled = false;

//       button.textContent =
//         action === 'forgot-send-otp'
//           ? 'Send OTP'
//           : action === 'forgot-verify-otp'
//             ? 'Verify OTP'
//             : 'Reset Password';
//     }
//   }
// }

store.subscribe((scope, detail) => {
  switch (scope) {
    case 'none':
      return;
    case 'toasts':
      renderToasts();
      return;
    case 'modal':
      renderModal();
      return;
    case 'popovers':
      renderPopovers();
      return;
    case 'owner-search':
      renderOwnerSearchSlot();
      return;
    case 'owner-table':
      renderOwnerTableSlot();
      return;
    case 'menu-grid': {
      const slot = document.getElementById('menu-grid-slot');
      if (slot) slot.innerHTML = renderMenuGrid();
      return;
    }
    case 'checkout-summary': {
      const slot = document.getElementById('checkout-summary-slot');
      if (slot) slot.innerHTML = renderCheckoutSummary();
      return;
    }
    case 'cart-add':
      updateCartAddFeedback(detail && detail.productId);
      return;
    case 'all':
    default:
      renderApp();
  }
});

// Resilient image fallback handler (capture phase because img error does not bubble)
document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || img.dataset.safeImg !== '1') return;
    const variant = img.dataset.fallbackVariant || 'dish';
    const label = img.dataset.fallbackLabel || img.alt || '';
    const classes = img.className;

    let replacement;
    if (variant === 'avatar') {
      replacement = document.createElement('span');
      replacement.setAttribute('role', 'img');
      replacement.setAttribute('aria-label', img.alt || label);
      replacement.className = `fallback-avatar ${classes}`;
      replacement.textContent = getInitials(label);
    } else if (variant === 'hero') {
      replacement = document.createElement('div');
      replacement.setAttribute('aria-hidden', 'true');
      replacement.className = `fallback-hero ${classes}`;
    } else {
      replacement = document.createElement('div');
      replacement.setAttribute('role', 'img');
      replacement.setAttribute('aria-label', img.alt || label);
      replacement.className = `fallback-dish ${classes}`;
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined icon-28';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'restaurant';
      replacement.appendChild(icon);
    }
    img.replaceWith(replacement);
  },
  true,
);

// Outside click handling for popovers and modal/drawer backdrops
document.addEventListener('mousedown', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;

  if (target.matches('[data-action="close-modal-backdrop"]')) {
    store.closeModal();
    return;
  }
  if (target.matches('[data-action="close-order-confirmed-backdrop"]')) {
    store.closeModal();
    store.navigate('/orders');
    return;
  }
  if (target.matches('[data-action="close-mobile-nav-backdrop"]')) {
    store.ui.mobileNavOpen = false;
    const drawerSlot = document.getElementById('owner-drawer-slot');
    if (drawerSlot) drawerSlot.innerHTML = '';
    syncBodyScrollLock();
    return;
  }

  if (store.ui.openPopover) {
    const root = target.closest(`[data-popover-root="${store.ui.openPopover}"]`);
    if (!root) {
      store.ui.openPopover = null;
      renderPopovers();
    }
  }
  if (store.ui.ownerSearchFocused) {
    const searchRoot = target.closest('[data-popover-root="owner-search"]');
    if (!searchRoot) {
      store.ui.ownerSearchFocused = false;
      renderOwnerSearchSlot();
    }
  }
});

// Keyboard Escape closes modal, mobile drawer, or open popover
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (store.ui.modal) {
    if (store.ui.modal.type === 'order-confirmed') {
      store.closeModal();
      store.navigate('/orders');
    } else {
      store.closeModal();
    }
    return;
  }
  if (store.ui.mobileNavOpen) {
    store.ui.mobileNavOpen = false;
    const drawerSlot = document.getElementById('owner-drawer-slot');
    if (drawerSlot) drawerSlot.innerHTML = '';
    syncBodyScrollLock();
    return;
  }
  store.closePopovers();
});

// Focusin on owner global search
document.addEventListener('focusin', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.id === 'owner-search-input') {
    store.ui.ownerSearchFocused = true;
    renderOwnerSearchSlot();
  }
});

// Live input handling (scoped updates to preserve cursor/focus)
document.addEventListener('input', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;

  if (target.id === 'menu-search-input') {
    store.ui.menuSearchQuery = target.value;
    store.emit('menu-grid');
    return;
  }

  if (target.id === 'owner-search-input') {
    store.ui.ownerSearchQuery = target.value;
    store.ui.ownerSearchFocused = true;
    store.emit('owner-search');
    store.emit('owner-table');
    return;
  }

  if (target.id === 'promo-code-input') {
    const draft = store.ensureCheckoutDraft();
    draft.promoInput = target.value;
    if (store.ui.promoError) {
      store.ui.promoError = '';
      setInlineError('promo-error-slot', '');
    }
    return;
  }

  if (target.id === 'reject-reason-input' && store.ui.modalError) {
    store.ui.modalError = '';
    setInlineError('modal-error-slot', '');
    return;
  }

  const checkoutForm = target.closest('#checkout-form');
  if (checkoutForm && target.name) {
    const draft = store.ensureCheckoutDraft();
    if (Object.prototype.hasOwnProperty.call(draft, target.name)) {
      draft[target.name] = target.value;
    }
    return;
  }

  
});

// Delegated click handler
document.addEventListener('click', (e) => {
  const el = e.target instanceof Element ? e.target.closest('[data-action]') : null;
  if (!el) return;
  const action = el.getAttribute('data-action');

  switch (action) {
    case 'navigate': {
      const to = el.getAttribute('data-to');
      if (to) store.navigate(to);
      break;
    }
    case 'open-full-menu':
      store.ui.menuCategoryFilter = 'All';
      store.ui.menuSearchQuery = '';
      store.navigate('/menu');
      break;
    case 'open-category':
      store.ui.menuCategoryFilter = el.getAttribute('data-category') || 'All';
      store.ui.menuSearchQuery = '';
      store.navigate('/menu');
      break;
    case 'toggle-login-password': {
      const input = document.getElementById('login-password-input');
      const toggle = document.getElementById('login-password-toggle');
      if (input instanceof HTMLInputElement && toggle) {
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        toggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
        const icon = toggle.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = showing ? 'visibility' : 'visibility_off';
      }
      break;
    }
  case 'open-forgot-modal':
  store.openModal('forgot', {
    step: 'email',
    email: '',
  });
  break;

case 'forgot-send-otp':
case 'forgot-verify-otp':
case 'forgot-reset-password':
  handleForgotPasswordAction(action, el);
  break;
   
    case 'logout':
  ownerProductsLoaded = false;
  ownerProductsLoading = false;
  store.logout();
  break;
    case 'toggle-popover': {
      const name = el.getAttribute('data-popover');
      if (name) store.setPopover(name);
      break;
    }
    case 'open-mobile-nav': {
      store.ui.mobileNavOpen = true;
      const shell = document.querySelector('.owner-shell');
      const activeNav = (shell && shell.getAttribute('data-owner-nav')) || 'dashboard';
      const drawerSlot = document.getElementById('owner-drawer-slot');
      if (drawerSlot) drawerSlot.innerHTML = renderOwnerDrawer(activeNav);
      syncBodyScrollLock();
      break;
    }
    case 'close-mobile-nav': {
      store.ui.mobileNavOpen = false;
      const drawerSlot = document.getElementById('owner-drawer-slot');
      if (drawerSlot) drawerSlot.innerHTML = '';
      syncBodyScrollLock();
      break;
    }
    case 'mark-all-notifs-read':
      store.markAllNotificationsRead();
      break;
    case 'open-notif': {
      const id = el.getAttribute('data-id');
      const orderId = el.getAttribute('data-order-id');
      if (id) store.markNotificationRead(id);
      store.ui.openPopover = null;
      if (orderId) {
        store.navigate('/owner/orders');
      } else {
        renderPopovers();
      }
      break;
    }
    case 'search-jump': {
      const to = el.getAttribute('data-to');
      store.ui.ownerSearchFocused = false;
      if (to) store.navigate(to);
      break;
    }
    case 'close-modal':
      store.closeModal();
      break;
    case 'close-order-confirmed': {
      const to = el.getAttribute('data-to') || '/orders';
      store.closeModal();
      store.navigate(to);
      break;
    }
    case 'close-customer-order-detail': {
      const targetId = el.getAttribute('data-target-id');
      store.closeModal();
      if (targetId) {
        window.setTimeout(() => {
          const panel = document.getElementById(targetId);
          if (panel) panel.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
      break;
    }
    case 'dismiss-toast': {
      const id = el.getAttribute('data-id');
      if (id) store.dismissToast(id);
      break;
    }
    case 'add-to-cart': {
      const id = el.getAttribute('data-id');
      if (id) store.addToCart(id, 1);
      break;
    }
    case 'set-menu-category': {
      const cat = el.getAttribute('data-category') || 'All';
      store.ui.menuCategoryFilter = cat;
      document.querySelectorAll('[data-action="set-menu-category"]').forEach((btn) => {
        const active = btn.getAttribute('data-category') === cat;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      store.emit('menu-grid');
      break;
    }
    case 'clear-menu-filters': {
      store.ui.menuCategoryFilter = 'All';
      store.ui.menuSearchQuery = '';
      store.emit('all');
      break;
    }
    case 'cart-qty': {
      const id = el.getAttribute('data-id');
      const delta = Number(el.getAttribute('data-delta'));
      if (id && Number.isFinite(delta)) store.updateCartQuantity(id, delta);
      break;
    }
    case 'cart-remove': {
      const id = el.getAttribute('data-id');
      if (id) store.removeFromCart(id);
      break;
    }
    case 'select-address-preset': {
      const preset = el.getAttribute('data-preset') || 'new';
      const draft = store.ensureCheckoutDraft();
      const saved = store.getSavedAddresses();
      const match = saved.find((a) => a.key === preset);
      draft.preset = preset;
      if (match) {
        draft.recipientName = match.recipientName;
        draft.phone = match.phone;
        draft.street = match.street;
        draft.city = match.city;
        draft.state = match.state;
        draft.pin = match.pin;
      } else {
        draft.recipientName = '';
        draft.phone = '';
        draft.street = '';
        draft.city = '';
        draft.state = '';
        draft.pin = '';
      }
      const form = document.getElementById('checkout-form');
      if (form) {
        ['recipientName', 'phone', 'street', 'city', 'state', 'pin'].forEach((field) => {
          const input = form.querySelector(`[name="${field}"]`);
          if (input instanceof HTMLInputElement) input.value = draft[field];
        });
      }
      document.querySelectorAll('[data-action="select-address-preset"]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-preset') === preset);
      });
      break;
    }
    case 'select-payment': {
      const method = el.getAttribute('data-method');
      if (!method) break;
      const draft = store.ensureCheckoutDraft();
      draft.paymentMethod = method;
      document.querySelectorAll('[data-action="select-payment"]').forEach((btn) => {
        const active = btn.getAttribute('data-method') === method;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      break;
    }
    case 'apply-promo': {
      const draft = store.ensureCheckoutDraft();
      const input = document.getElementById('promo-code-input');
      const entered = (input instanceof HTMLInputElement ? input.value : draft.promoInput)
        .trim()
        .toUpperCase();
      const expected = String(store.state.settings.promoCode || '').trim().toUpperCase();
      store.ui.promoError = '';
      if (!expected) {
        store.ui.promoError = 'No active promo code is available right now.';
        setInlineError('promo-error-slot', store.ui.promoError);
        break;
      }
      if (entered === expected) {
        draft.promoInput = expected;
        draft.promoApplied = true;
        store.emit('checkout-summary');
      } else {
        draft.promoApplied = false;
        store.ui.promoError = `Invalid promo code. Try ${expected} for ${store.state.settings.promoDiscountPercent}% off.`;
        setInlineError('promo-error-slot', store.ui.promoError);
      }
      break;
    }
    case 'remove-promo': {
      const draft = store.ensureCheckoutDraft();
      draft.promoApplied = false;
      draft.promoInput = '';
      store.ui.promoError = '';
      store.emit('checkout-summary');
      break;
    }
    case 'view-customer-order': {
      const id = el.getAttribute('data-id');
      if (!id) break;
      store.ui.selectedOrderId = id;
      store.ui.modal = { type: 'customer-order-detail', payload: id };
      store.emit('all');
      break;
    }
    case 'start-preparing': {
      const id = el.getAttribute('data-id');
      if (id) store.startPreparingOrder(id);
      break;
    }
    case 'toggle-prep-stage': {
      const id = el.getAttribute('data-id');
      if (id) store.toggleOrderPrepStage(id);
      break;
    }
    case 'mark-ready': {
      const id = el.getAttribute('data-id');
      if (id) store.markOrderReady(id);
      break;
    }
    case 'clear-owner-search': {
      store.ui.ownerSearchQuery = '';
      const input = document.getElementById('owner-search-input');
      if (input instanceof HTMLInputElement) input.value = '';
      store.emit('owner-search');
      store.emit('owner-table');
      break;
    }
    case 'set-owner-order-filter': {
      const filter = el.getAttribute('data-filter') || 'ALL';
      store.ui.ownerOrderFilter = filter;
      document.querySelectorAll('[data-action="set-owner-order-filter"]').forEach((btn) => {
        const active = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      store.emit('owner-table');
      break;
    }
    case 'reset-owner-order-filters': {
      store.ui.ownerOrderFilter = 'ALL';
      store.ui.ownerSearchQuery = '';
      store.emit('all');
      break;
    }
    case 'view-owner-order': {
      const id = el.getAttribute('data-id');
      if (id) store.openModal('owner-view-order', id);
      break;
    }
    case 'accept-order': {
      const id = el.getAttribute('data-id');
      const closeAfter = el.getAttribute('data-close-after') === '1';
      if (id) {
        if (closeAfter) store.ui.modal = null;
        store.acceptOrder(id);
      }
      break;
    }
    case 'open-reject-modal': {
      const id = el.getAttribute('data-id');
      if (id) store.openModal('owner-reject-order', id);
      break;
    }
    case 'confirm-reject-order': {
      const id = el.getAttribute('data-id');
      const input = document.getElementById('reject-reason-input');
      const reason = input instanceof HTMLTextAreaElement ? input.value : '';
      if (!id) break;
      const res = store.rejectOrder(id, reason);
      if (!res.ok) {
        store.ui.modalError = res.error || 'Could not reject order.';
        setInlineError('modal-error-slot', store.ui.modalError);
      } else {
        store.closeModal();
      }
      break;
    }
    case 'complete-order': {
      const id = el.getAttribute('data-id');
      const closeAfter = el.getAttribute('data-close-after') === '1';
      if (id) {
        if (closeAfter) store.ui.modal = null;
        store.completeOrder(id);
      }
      break;
    }
    case 'open-product-modal': {
      const id = el.getAttribute('data-id') || null;
      store.openModal('owner-product', id);
      break;
    }
 
    case 'toggle-product': {
      const id = el.getAttribute('data-id');
      if (id) store.toggleProductAvailability(id);
      break;
    }
    case 'open-category-modal': {
      const id = el.getAttribute('data-id') || null;
      store.openModal('owner-category', id);
      break;
    }
    case 'toggle-category': {
      const id = el.getAttribute('data-id');
      if (id) store.toggleCategoryActive(id);
      break;
    }
    case 'open-staff-modal':
      store.openModal('owner-staff');
      break;
    case 'toggle-staff': {
      const id = el.getAttribute('data-id');
      if (id) store.toggleStaffEnabled(id);
      break;
    }
    case 'ask-reset-data':
      store.ui.confirmReset = true;
      store.emit('all');
      break;
    case 'cancel-reset-data':
      store.ui.confirmReset = false;
      store.emit('all');
      break;
    case 'confirm-reset-data':
      store.resetDemoData();
      break;
    default:
      break;
  }
});

// Delegated form submission handler
document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  const formType = form.getAttribute('data-form');
  if (!formType) return;
  e.preventDefault();

  const data = new FormData(form);

  switch (formType) {
    case 'login-form': {
      store.ui.loginError = '';
      setInlineError('login-error-slot', '', true);
      const res = await store.login(String(data.get('email') || ''), String(data.get('password') || ''));
      if (!res.ok) {
        store.ui.loginError = res.error || 'Sign in failed.';
        setInlineError('login-error-slot', store.ui.loginError, true);
      }
      break;
    }
    case 'register-form': {
      store.ui.registerError = '';
      setInlineError('register-error-slot', '', true);
      const name = String(data.get('name') || '');
      const email = String(data.get('email') || '');
      const password = String(data.get('password') || '');
      const confirmPassword = String(data.get('confirmPassword') || '');
      if (password !== confirmPassword) {
        store.ui.registerError = 'Passwords do not match. Please re-enter them.';
        setInlineError('register-error-slot', store.ui.registerError, true);
        break;
      }
      const res = await store.registerCustomer(name, email, password);
      if (!res.ok) {
        store.ui.registerError = res.error || 'Registration failed.';
        setInlineError('register-error-slot', store.ui.registerError, true);
      }
      break;
    }
    case 'home-search-form': {
      store.ui.menuCategoryFilter = 'All';
      store.ui.menuSearchQuery = String(data.get('query') || '').trim();
      store.navigate('/menu');
      break;
    }
    case 'checkout-form': {
      store.ui.checkoutError = '';
      setInlineError('checkout-error-slot', '', true);
      const draft = store.ensureCheckoutDraft();
      const res = store.placeOrder({
        address: {
          recipientName: String(data.get('recipientName') || ''),
          phone: String(data.get('phone') || ''),
          street: String(data.get('street') || ''),
          city: String(data.get('city') || ''),
          state: String(data.get('state') || ''),
          pin: String(data.get('pin') || ''),
          instructions: String(data.get('instructions') || ''),
        },
        paymentMethod: draft.paymentMethod,
        promoCode: draft.promoApplied ? store.state.settings.promoCode : undefined,
      });
      if (!res.ok || !res.order) {
        store.ui.checkoutError = res.error || 'Could not place your order.';
        setInlineError('checkout-error-slot', store.ui.checkoutError, true);
        break;
      }
      store.ui.modal = { type: 'order-confirmed', payload: { order: res.order } };
      renderApp();
      break;
    }
case 'product-form': {
  const id = form.getAttribute('data-id') || undefined;

  const selectedFile = data.get('imageFile');

  const imageFile =
    selectedFile instanceof File && selectedFile.size > 0
      ? selectedFile
      : null;

  const saveButton = form.querySelector('[type="submit"]');

  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';
  }

  try {
    store.ui.modalError = '';
    setInlineError('modal-error-slot', '');

    const res = await store.saveProduct({
      id,
      name: String(data.get('name') || '').trim(),
      description: String(data.get('description') || '').trim(),
      price: Number.parseFloat(String(data.get('price') || '')),
      categoryId: String(data.get('categoryId') || ''),
      imageFile,
      available: data.get('available') === 'on',
    });

    if (!res.ok) {
      store.ui.modalError = res.error || 'Could not save product.';
      setInlineError('modal-error-slot', store.ui.modalError);
    } else {
      ownerProductsLoaded = true;
      store.closeModal();
    }
  } catch (error) {
    store.ui.modalError = error.message || 'Could not save product.';
    setInlineError('modal-error-slot', store.ui.modalError);
  } finally {
    if (saveButton && saveButton.isConnected) {
      saveButton.disabled = false;
      saveButton.textContent = id ? 'Update Product' : 'Add Product';;
    }
  }

  break;
}
    case 'category-form': {
      const id = form.getAttribute('data-id') || undefined;
      const res = store.saveCategory({
        id,
        name: String(data.get('name') || ''),
        description: String(data.get('description') || ''),
      });
      if (!res.ok) {
        store.ui.modalError = res.error || 'Could not save category.';
        setInlineError('modal-error-slot', store.ui.modalError);
      } else {
        store.closeModal();
      }
      break;
    }
    // case 'staff-form': {
    //   const res = store.createKitchenStaff({
    //     name: String(data.get('name') || ''),
    //     email: String(data.get('email') || ''),
    //     password: String(data.get('password') || ''),
    //   });
    //   if (!res.ok) {
    //     store.ui.modalError = res.error || 'Could not create kitchen staff account.';
    //     setInlineError('modal-error-slot', store.ui.modalError);
    //   } else {
    //     store.closeModal();
    //   }
    //   break;
    // }

    case 'staff-form': {
  const res = await store.createKitchenStaff({
    name: String(data.get('name') || ''),
    email: String(data.get('email') || ''),
    password: String(data.get('password') || ''),
  });

  if (!res.ok) {
    store.ui.modalError =
      res.error || 'Could not create kitchen staff account.';

    setInlineError('modal-error-slot', store.ui.modalError);
  } else {
    store.closeModal();
  }

  break;
}
    case 'settings-form': {
      store.updateSettings({
        restaurantName: String(data.get('restaurantName') || '').trim() || 'FoodHub Kitchens',
        tagline: String(data.get('tagline') || '').trim() || 'Freshly prepared, delivered with care.',
        supportPhone: String(data.get('supportPhone') || '').trim(),
        address: String(data.get('address') || '').trim(),
        deliveryFee: Number.parseFloat(String(data.get('deliveryFee') || '0')) || 0,
        taxRatePercent: Number.parseFloat(String(data.get('taxRatePercent') || '0')) || 0,
        promoCode: String(data.get('promoCode') || '').trim().toUpperCase(),
        promoDiscountPercent: Number.parseFloat(String(data.get('promoDiscountPercent') || '0')) || 0,
        defaultEtaMinutes: String(data.get('defaultEtaMinutes') || '').trim() || '25–30 minutes',
        acceptingOrders: data.get('acceptingOrders') === 'on',
      });
      break;
    }
    default:
      break;
  }
});

// Keep Kitchen Display clock synced without full re-renders
window.setInterval(() => {
  const clockEl = document.getElementById('kitchen-clock');
  if (clockEl) clockEl.textContent = formatCurrentTimeLabel();
}, 15000);

// Boot application
store.init();
renderApp();
