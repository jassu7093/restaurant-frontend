import { IMAGES, OrderStatus, UserRole } from './data.js';
import { store } from './store.js';
import { escapeHtml, getInitials, isSafeImageUrl } from './utils.js';

export function renderIcon(name, extraClass = '') {
  return `<span class="material-symbols-outlined ${escapeHtml(extraClass)}" aria-hidden="true">${escapeHtml(name)}</span>`;
}

export function renderSafeImage({
  src,
  alt,
  className = '',
  fallbackVariant = 'dish',
  fallbackLabel = '',
}) {
  const safeAlt = escapeHtml(alt || '');
  const safeClass = escapeHtml(className);
  const safeLabel = escapeHtml(fallbackLabel || alt || '');

  if (!src || !isSafeImageUrl(src)) {
    return renderFallbackMarkup({ alt: safeAlt, className: safeClass, fallbackVariant, label: fallbackLabel || alt });
  }

  return `<img
    src="${escapeHtml(src.trim())}"
    alt="${safeAlt}"
    referrerpolicy="no-referrer"
    data-safe-img="1"
    data-fallback-variant="${escapeHtml(fallbackVariant)}"
    data-fallback-label="${safeLabel}"
    class="${safeClass}"
  />`;
}

function renderFallbackMarkup({ alt, className, fallbackVariant, label }) {
  if (fallbackVariant === 'avatar') {
    return `<span role="img" aria-label="${alt}" class="fallback-avatar ${className}">${escapeHtml(getInitials(label))}</span>`;
  }
  if (fallbackVariant === 'hero') {
    return `<div aria-hidden="true" class="fallback-hero ${className}"></div>`;
  }
  return `<div role="img" aria-label="${alt}" class="fallback-dish ${className}">${renderIcon('restaurant', 'icon-28')}</div>`;
}

export function renderOrderStatusBadge(status) {
  switch (status) {
    case OrderStatus.PLACED:
      return '<span class="badge badge-placed">Placed</span>';
    case OrderStatus.ACCEPTED:
      return '<span class="badge badge-accepted">Accepted</span>';
    case OrderStatus.PREPARING:
      return '<span class="badge badge-preparing">Preparing</span>';
    case OrderStatus.READY:
      return '<span class="badge badge-ready">Ready</span>';
    case OrderStatus.COMPLETED:
      return '<span class="badge badge-completed">Completed</span>';
    case OrderStatus.REJECTED:
      return '<span class="badge badge-rejected">Rejected</span>';
    default:
      return '';
  }
}

export function renderAlert(message, tone = 'error') {
  if (!message) return '';
  const cls = tone === 'warning' ? 'alert-warning' : 'alert-error';
  const icon = tone === 'warning' ? 'warning' : 'error';
  const iconCls = tone === 'warning' ? 'icon-18' : 'icon-18 icon-error';
  return `<div role="alert" class="alert ${cls}">
    ${renderIcon(icon, iconCls)}
    <span>${escapeHtml(message)}</span>
  </div>`;
}

const CUSTOMER_NAV = [
  { key: 'home', label: 'Home', to: '/home' },
  { key: 'menu', label: 'Menu', to: '/menu' },
  { key: 'orders', label: 'My Orders', to: '/orders' },
];

export function renderCustomerProfilePopover() {
  if (store.ui.openPopover !== 'customer-profile') return '';
  const user = store.getCurrentUser();
  const cartCount = store.getCartCount();
  return `<div role="menu" class="popover popover-right popover-w-lg">
    <div class="popover-user">
      <p class="t-label-md c-card truncate">${escapeHtml(user ? user.name : 'Guest')}</p>
      <p class="t-body-sm c-muted truncate">${escapeHtml(user ? user.email : '')}</p>
    </div>
    <div class="popover-group">
      <button type="button" role="menuitem" class="popover-item" data-action="navigate" data-to="/orders">
        ${renderIcon('receipt_long', 'icon-18 icon-muted')}
        <span>My Orders</span>
      </button>
      <button type="button" role="menuitem" class="popover-item" data-action="navigate" data-to="/cart">
        ${renderIcon('shopping_cart', 'icon-18 icon-muted')}
        <span>Shopping Cart (<span id="menu-cart-count">${cartCount}</span>)</span>
      </button>
    </div>
    <div class="popover-group popover-group-bordered">
      <p class="popover-group-label">Switch Portal</p>
      <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.KITCHEN}">
        ${renderIcon('skillet', 'icon-18 icon-muted')}
        <span>Kitchen Display</span>
      </button>
      <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.OWNER}">
        ${renderIcon('dashboard', 'icon-18 icon-muted')}
        <span>Owner Portal</span>
      </button>
    </div>
    <div class="popover-group popover-group-bordered">
      <button type="button" role="menuitem" class="popover-item popover-item-danger" data-action="logout">
        ${renderIcon('logout', 'icon-18')}
        <span>Logout</span>
      </button>
    </div>
  </div>`;
}

export function renderCustomerLayout(activeNav, innerHtml) {
  const user = store.getCurrentUser();
  const cartCount = store.getCartCount();
  const settings = store.state.settings;
  const isMenuOpen = store.ui.openPopover === 'customer-profile';
  const userName = user ? user.name : 'Guest';

  return `<div class="app-shell">
    <header class="cust-header">
      <div class="container cust-header-inner">
        <button type="button" class="brand-btn" data-action="navigate" data-to="/home">
          <span class="brand-mark">${renderIcon('restaurant_menu', 'icon-20')}</span>
          <span class="t-headline-sm c-surface nowrap">FoodHub</span>
        </button>

        <nav class="cust-nav" aria-label="Primary navigation">
          ${CUSTOMER_NAV.map((item) => {
            const active = activeNav === item.key;
            return `<button
              type="button"
              class="cust-nav-btn${active ? ' is-active' : ''}"
              ${active ? 'aria-current="page"' : ''}
              data-action="navigate"
              data-to="${item.to}"
            >${escapeHtml(item.label)}</button>`;
          }).join('')}
        </nav>

        <div class="row gap-md shrink-0">
          <button
            id="header-cart-btn"
            type="button"
            class="icon-btn${activeNav === 'cart' ? ' is-active' : ''}"
            aria-label="Shopping cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}"
            data-action="navigate"
            data-to="/cart"
          >
            ${renderIcon('shopping_cart', 'icon-20')}
            <span id="header-cart-badge" class="cart-badge" aria-hidden="true">${cartCount}</span>
          </button>

          <div class="popover-anchor header-divider-left" data-popover-root="customer-profile">
            <button
              type="button"
              class="profile-trigger"
              aria-expanded="${isMenuOpen ? 'true' : 'false'}"
              aria-haspopup="menu"
              data-action="toggle-popover"
              data-popover="customer-profile"
            >
              ${renderSafeImage({
                src: (user && user.avatarUrl) || IMAGES.avatarCustomer,
                alt: userName,
                fallbackVariant: 'avatar',
                fallbackLabel: userName,
                className: 'avatar-img',
              })}
              <span class="hide-xs t-label-md c-surface nowrap truncate profile-name-trunc">${escapeHtml(userName)}</span>
            </button>
            <div id="customer-profile-popover-slot">${renderCustomerProfilePopover()}</div>
          </div>
        </div>
      </div>

      <nav class="cust-mobile-nav" aria-label="Mobile navigation">
        ${CUSTOMER_NAV.map((item) => {
          const active = activeNav === item.key;
          return `<button
            type="button"
            class="cust-mobile-nav-btn${active ? ' is-active' : ''}"
            ${active ? 'aria-current="page"' : ''}
            data-action="navigate"
            data-to="${item.to}"
          >${escapeHtml(item.label)}</button>`;
        }).join('')}
      </nav>
    </header>

    <div class="flex-1 stack-xs">${innerHtml}</div>

    <footer class="cust-footer">
      <div class="container cust-footer-inner">
        <span class="t-body-sm c-muted">&copy; 2026 ${escapeHtml(settings.restaurantName)}. ${escapeHtml(settings.tagline)}</span>
        <div class="row gap-md">
          <button type="button" class="btn-link-muted" data-action="navigate" data-to="/menu">Menu</button>
          <button type="button" class="btn-link-muted" data-action="navigate" data-to="/orders">Track Order</button>
        </div>
      </div>
    </footer>
  </div>`;
}

const OWNER_NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: '/owner' },
  { key: 'orders', label: 'Orders', icon: 'receipt_long', to: '/owner/orders' },
  { key: 'products', label: 'Products', icon: 'fastfood', to: '/owner/products' },
  { key: 'categories', label: 'Categories', icon: 'category', to: '/owner/categories' },
  { key: 'staff', label: 'Kitchen Staff', icon: 'badge', to: '/owner/staff' },
  { key: 'settings', label: 'Settings', icon: 'settings', to: '/owner/settings' },
];

function renderOwnerSidebarInner(activeNav) {
  return `<div class="stack-xl">
    <div class="row-between gap-sm">
      <button type="button" class="brand-btn" data-action="navigate" data-to="/owner">
        <span class="brand-mark">${renderIcon('restaurant_menu', 'icon-20')}</span>
        <div>
          <span class="t-headline-sm c-on-dark block leading-tight nowrap">FoodHub</span>
          <span class="t-body-sm c-on-dark-70 nowrap">Owner Portal</span>
        </div>
      </button>
      <button
        type="button"
        class="icon-btn-close icon-btn-close-dark owner-drawer-close"
        aria-label="Close navigation menu"
        data-action="close-mobile-nav"
      >${renderIcon('close', 'icon-20')}</button>
    </div>

    <nav class="owner-nav" aria-label="Owner sidebar navigation">
      ${OWNER_NAV.map((item) => {
        const active = activeNav === item.key;
        return `<button
          type="button"
          class="owner-nav-btn${active ? ' is-active' : ''}"
          ${active ? 'aria-current="page"' : ''}
          data-action="navigate"
          data-to="${item.to}"
        >
          ${renderIcon(item.icon, 'icon-20')}
          <span>${escapeHtml(item.label)}</span>
        </button>`;
      }).join('')}
    </nav>
  </div>

  <button type="button" class="owner-nav-btn" data-action="logout">
    ${renderIcon('logout', 'icon-20')}
    <span>Logout</span>
  </button>`;
}

export function renderOwnerDrawer(activeNav) {
  if (!store.ui.mobileNavOpen) return '';
  return `<div class="owner-drawer-backdrop" data-action="close-mobile-nav-backdrop">
    <aside class="owner-drawer">${renderOwnerSidebarInner(activeNav)}</aside>
  </div>`;
}

export function renderOwnerSearchPopover() {
  if (!store.ui.ownerSearchFocused) return '';
  const results = store.getOwnerQuickResults();
  if (!results) return '';

  if (results.total === 0) {
    return `<div class="popover popover-search">
      <p class="popover-user t-body-sm c-muted">No matching orders, dishes, or staff.</p>
    </div>`;
  }

  let sections = '';
  if (results.matchedOrders.length > 0) {
    sections += `<div class="popover-search-section">
      <p class="popover-group-label">Orders</p>
      ${results.matchedOrders
        .map(
          (o) => `<button type="button" class="popover-search-item" data-action="search-jump" data-to="/owner/orders">
            <span class="t-mono c-card">${escapeHtml(o.orderNumber)}</span>
            <span class="t-body-sm c-muted truncate">${escapeHtml(o.customerName)}</span>
          </button>`,
        )
        .join('')}
    </div>`;
  }
  if (results.matchedProducts.length > 0) {
    sections += `<div class="popover-search-section">
      <p class="popover-group-label">Products</p>
      ${results.matchedProducts
        .map(
          (p) => `<button type="button" class="popover-search-item" data-action="search-jump" data-to="/owner/products">
            <span class="t-body-md c-card truncate">${escapeHtml(p.name)}</span>
            <span class="t-body-sm c-muted shrink-0">${escapeHtml(p.category)}</span>
          </button>`,
        )
        .join('')}
    </div>`;
  }
  if (results.matchedStaff.length > 0) {
    sections += `<div class="popover-search-section">
      <p class="popover-group-label">Kitchen Staff</p>
      ${results.matchedStaff
        .map(
          (s) => `<button type="button" class="popover-search-item" data-action="search-jump" data-to="/owner/staff">
            <span class="t-body-md c-card truncate">${escapeHtml(s.name)}</span>
            <span class="t-body-sm c-muted shrink-0">${s.enabled ? 'Enabled' : 'Disabled'}</span>
          </button>`,
        )
        .join('')}
    </div>`;
  }

  return `<div class="popover popover-search">${sections}</div>`;
}

export function renderOwnerNotifPopover() {
  if (store.ui.openPopover !== 'owner-notif') return '';
  const notifs = store.state.notifications;
  const unread = store.getUnreadNotificationCount();
  return `<div class="popover popover-right popover-notif">
    <div class="popover-head">
      <span class="t-label-lg c-card">Notifications</span>
      ${unread > 0 ? '<button type="button" class="btn-link btn-link-sm" data-action="mark-all-notifs-read">Mark all read</button>' : ''}
    </div>
    <div class="notif-scroll">
      ${
        notifs.length === 0
          ? '<p class="kitchen-empty t-body-sm c-muted">You are all caught up.</p>'
          : notifs
              .map(
                (n) => `<button
                  type="button"
                  class="notif-item${n.read ? '' : ' is-unread'}"
                  data-action="open-notif"
                  data-id="${escapeHtml(n.id)}"
                  data-order-id="${escapeHtml(n.orderId || '')}"
                >
                  <div class="row-between gap-sm">
                    <span class="t-label-md c-card">${escapeHtml(n.title)}</span>
                    <span class="t-body-sm c-muted shrink-0">${escapeHtml(n.timeLabel)}</span>
                  </div>
                  <p class="t-body-sm c-muted">${escapeHtml(n.message)}</p>
                </button>`,
              )
              .join('')
      }
    </div>
  </div>`;
}

export function renderOwnerProfilePopover() {
  if (store.ui.openPopover !== 'owner-profile') return '';
  return `<div role="menu" class="popover popover-right popover-w-md">
    <div class="popover-group">
      <button type="button" role="menuitem" class="popover-item" data-action="navigate" data-to="/owner/settings">
        ${renderIcon('settings', 'icon-18 icon-muted')}
        <span>Settings</span>
      </button>
    </div>
    <div class="popover-group popover-group-bordered">
      <p class="popover-group-label">Switch Portal</p>
      <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.KITCHEN}">
        ${renderIcon('skillet', 'icon-18 icon-muted')}
        <span>Kitchen Display</span>
      </button>
      <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.CUSTOMER}">
        ${renderIcon('storefront', 'icon-18 icon-muted')}
        <span>Customer Storefront</span>
      </button>
    </div>
    <div class="popover-group popover-group-bordered">
      <button type="button" role="menuitem" class="popover-item popover-item-danger" data-action="logout">
        ${renderIcon('logout', 'icon-18')}
        <span>Logout</span>
      </button>
    </div>
  </div>`;
}

export function renderKitchenPortalPopover() {
  if (store.ui.openPopover !== 'kitchen-portal') return '';
  return `<div role="menu" class="popover popover-left popover-w-md">
    <p class="popover-group-label">Switch Portal</p>
    <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.OWNER}">
      ${renderIcon('dashboard', 'icon-18 icon-muted')}
      <span>Owner Portal</span>
    </button>
    <button type="button" role="menuitem" class="popover-item" data-action="switch-role" data-role="${UserRole.CUSTOMER}">
      ${renderIcon('storefront', 'icon-18 icon-muted')}
      <span>Customer Storefront</span>
    </button>
  </div>`;
}

export function renderOwnerLayout(activeNav, innerHtml) {
  const user = store.getCurrentUser();
  const userName = (user && user.name) || 'Rohan Kulkarni';
  const unread = store.getUnreadNotificationCount();
  const notifOpen = store.ui.openPopover === 'owner-notif';
  const profileOpen = store.ui.openPopover === 'owner-profile';

  return `<div class="owner-shell" data-owner-nav="${escapeHtml(activeNav)}">
    <aside class="owner-sidebar">${renderOwnerSidebarInner(activeNav)}</aside>
    <div id="owner-drawer-slot">${renderOwnerDrawer(activeNav)}</div>

    <div class="owner-workspace">
      <header class="owner-header">
        <div class="owner-header-left">
          <button
            type="button"
            class="owner-menu-btn"
            aria-label="Open navigation menu"
            data-action="open-mobile-nav"
          >${renderIcon('menu', 'icon-22')}</button>

          <div class="input-wrap popover-anchor" data-popover-root="owner-search">
            ${renderIcon('search', 'input-icon-left')}
            <input
              id="owner-search-input"
              type="search"
              class="input input-surface input-compact input-has-left"
              value="${escapeHtml(store.ui.ownerSearchQuery)}"
              placeholder="Search orders, dishes, or staff..."
              aria-label="Search orders, dishes, or staff"
            />
            <div id="owner-search-popover-slot">${renderOwnerSearchPopover()}</div>
          </div>
        </div>

        <div class="row gap-md shrink-0">
          <div class="popover-anchor" data-popover-root="owner-notif">
            <button
              id="owner-notif-btn"
              type="button"
              class="icon-btn"
              aria-label="${unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}"
              aria-expanded="${notifOpen ? 'true' : 'false'}"
              data-action="toggle-popover"
              data-popover="owner-notif"
            >
              ${renderIcon('notifications', 'icon-20')}
              <span id="owner-notif-dot" class="notif-dot${unread > 0 ? '' : ' hidden'}" aria-hidden="true"></span>
            </button>
            <div id="owner-notif-popover-slot">${renderOwnerNotifPopover()}</div>
          </div>

          <div class="popover-anchor header-divider-left" data-popover-root="owner-profile">
            <button
              type="button"
              class="profile-trigger"
              aria-expanded="${profileOpen ? 'true' : 'false'}"
              aria-haspopup="menu"
              data-action="toggle-popover"
              data-popover="owner-profile"
            >
              ${renderSafeImage({
                src: (user && user.avatarUrl) || IMAGES.avatarOwner,
                alt: userName,
                fallbackVariant: 'avatar',
                fallbackLabel: userName,
                className: 'avatar-img',
              })}
              <div class="hide-xs-block">
                <span class="t-label-md c-surface block leading-tight nowrap">${escapeHtml(userName)}</span>
                <span class="t-body-sm c-muted nowrap">Restaurant Owner</span>
              </div>
            </button>
            <div id="owner-profile-popover-slot">${renderOwnerProfilePopover()}</div>
          </div>
        </div>
      </header>

      <div class="flex-1 stack-xs">${innerHtml}</div>
    </div>
  </div>`;
}

export function renderToastsHtml() {
  if (store.ui.toasts.length === 0) return '';
  return `<div class="toast-stack" aria-live="polite" aria-atomic="false">
    ${store.ui.toasts
      .map((toast) => {
        const icon =
          toast.tone === 'error' ? 'error' : toast.tone === 'info' ? 'info' : 'check_circle';
        const iconCls =
          toast.tone === 'error'
            ? 'toast-icon-error'
            : toast.tone === 'info'
              ? 'toast-icon-info'
              : 'toast-icon-success';
        return `<div role="status" class="toast">
          <div class="row gap-sm min-w-0">
            ${renderIcon(icon, `icon-20 ${iconCls}`)}
            <span class="t-body-md c-on-dark truncate">${escapeHtml(toast.message)}</span>
          </div>
          <button
            type="button"
            class="toast-close"
            aria-label="Dismiss notification"
            data-action="dismiss-toast"
            data-id="${escapeHtml(toast.id)}"
          >${renderIcon('close', 'icon-16')}</button>
        </div>`;
      })
      .join('')}
  </div>`;
}
