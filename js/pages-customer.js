import {
  renderAlert,
  renderCustomerLayout,
  renderIcon,
  renderOrderStatusBadge,
  renderSafeImage,
} from './components.js';
import { DEMO_PASSCODE, IMAGES, OrderStatus, PaymentMethod, UserRole } from './data.js';
import { store } from './store.js';
import {
  calculateTotals,
  escapeHtml,
  formatCurrency,
  formatOrderItemsInline,
} from './utils.js';

function renderAuthVisual(subtitle, altText) {
  return `<div class="auth-visual">
    ${renderSafeImage({
      src: IMAGES.heroFeast,
      alt: altText,
      fallbackVariant: 'hero',
      className: 'auth-visual-img',
    })}
    <div class="auth-visual-scrim" aria-hidden="true"></div>
    <div class="auth-visual-top row gap-sm">
      <span class="brand-mark brand-mark-lg">${renderIcon('restaurant_menu', 'icon-24')}</span>
      <span class="t-headline-md c-on-dark">FoodHub</span>
    </div>
    <div class="auth-visual-copy stack-sm">
      <h1 class="t-display-lg c-on-dark">Delicious food, delivered with care.</h1>
      <p class="t-body-lg c-on-dark-90 pretty">${escapeHtml(subtitle)}</p>
    </div>
  </div>`;
}

export function renderLoginPage() {
  return `<div class="auth-shell">
    ${renderAuthVisual(
      'Order fresh Indian classics and artisan favorites straight from our kitchen to your table.',
      'Authentic Indian restaurant feast with biryani and paneer butter masala',
    )}
    <main class="auth-main">
      <div class="card auth-card stack-lg">
        <div class="stack-xs">
          <h2 class="t-headline-lg c-card">Welcome back</h2>
          <p class="t-body-md c-muted">Sign in to your FoodHub account to order or manage kitchen operations.</p>
        </div>

        <div id="login-error-slot">${renderAlert(store.ui.loginError)}</div>

        <form class="stack-md" data-form="login-form" novalidate>
          <label class="field">
            <span class="field-label">Email address</span>
            <div class="input-wrap">
              ${renderIcon('mail', 'input-icon-left')}
              <input
                type="email"
                name="email"
                class="input input-has-left"
                value="ananya.verma@foodhub.in"
                placeholder="you@example.com"
                inputmode="email"
                autocomplete="email"
                required
              />
            </div>
          </label>

          <label class="field">
            <span class="field-label">Password</span>
            <div class="input-wrap">
              ${renderIcon('lock', 'input-icon-left')}
              <input
                id="login-password-input"
                type="password"
                name="password"
                class="input input-has-left input-has-right"
                value="${escapeHtml(DEMO_PASSCODE)}"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              />
              <button
                id="login-password-toggle"
                type="button"
                class="input-icon-btn"
                aria-label="Show password"
                data-action="toggle-login-password"
              >${renderIcon('visibility', 'icon-18')}</button>
            </div>
          </label>

          <div class="row-between gap-sm">
            <label class="checkbox-label">
              <input type="checkbox" name="rememberMe" checked />
              <span class="t-body-md c-muted">Remember me</span>
            </label>
            <button type="button" class="btn-link btn-link-sm" data-action="open-forgot-modal">
              Forgot password?
            </button>
          </div>

          <button type="submit" class="btn btn-primary btn-lg btn-block">Login</button>
        </form>

        <div class="auth-divider stack-md">
          <div class="stack-sm">
            <span class="t-label-sm c-muted text-center">Quick portal access</span>
            <div class="quick-portal-grid">
              <button type="button" class="btn btn-surface btn-md-compact quick-portal-btn" data-action="switch-role" data-role="${UserRole.CUSTOMER}">Customer</button>
              <button type="button" class="btn btn-surface btn-md-compact quick-portal-btn" data-action="switch-role" data-role="${UserRole.KITCHEN}">Kitchen</button>
              <button type="button" class="btn btn-surface btn-md-compact quick-portal-btn" data-action="switch-role" data-role="${UserRole.OWNER}">Owner</button>
            </div>
          </div>

          <div class="row-center row-wrap gap-6">
            <span class="t-body-md c-muted">New to FoodHub?</span>
            <button type="button" class="btn-link" data-action="navigate" data-to="/register">
              Create customer account
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>`;
}

export function renderRegisterPage() {
  return `<div class="auth-shell">
    ${renderAuthVisual(
      'Create your customer account to browse the full menu, save delivery addresses, and track every order live.',
      'Freshly prepared Indian dishes at FoodHub',
    )}
    <main class="auth-main">
      <div class="card auth-card stack-lg">
        <div class="stack-xs">
          <h2 class="t-headline-lg c-card">Create your account</h2>
          <p class="t-body-md c-muted">Public registration is available for FoodHub customers.</p>
        </div>

        <div id="register-error-slot">${renderAlert(store.ui.registerError)}</div>

        <form class="stack-md" data-form="register-form" novalidate>
          <label class="field">
            <span class="field-label">Full name</span>
            <input type="text" name="name" class="input" placeholder="Ananya Verma" autocomplete="name" required />
          </label>

          <label class="field">
            <span class="field-label">Email address</span>
            <div class="input-wrap">
              ${renderIcon('mail', 'input-icon-left')}
              <input type="email" name="email" class="input input-has-left" placeholder="ananya.verma@foodhub.in" inputmode="email" autocomplete="email" required />
            </div>
          </label>

          <label class="field">
            <span class="field-label">Password</span>
            <div class="input-wrap">
              ${renderIcon('lock', 'input-icon-left')}
              <input type="password" name="password" class="input input-has-left" placeholder="Create a strong password" autocomplete="new-password" required />
            </div>
          </label>

          <label class="field">
            <span class="field-label">Confirm password</span>
            <div class="input-wrap">
              ${renderIcon('verified_user', 'input-icon-left')}
              <input type="password" name="confirmPassword" class="input input-has-left" placeholder="Re-enter your password" autocomplete="new-password" required />
            </div>
          </label>

          <button type="submit" class="btn btn-primary btn-lg btn-block mt-xs">Create Account</button>
        </form>

        <div class="auth-divider row-center gap-6">
          <span class="t-body-md c-muted">Already have an account?</span>
          <button type="button" class="btn-link" data-action="navigate" data-to="/login">Login</button>
        </div>
      </div>
    </main>
  </div>`;
}

function renderAddButton(dish, unavailableLabel) {
  if (!dish.available) {
    return `<button type="button" class="btn btn-soldout btn-md-compact" disabled>${escapeHtml(unavailableLabel)}</button>`;
  }
  const isAdded = Boolean(store.ui.addedIds[dish.id]);
  return `<button
    type="button"
    class="btn btn-primary btn-md-compact"
    data-action="add-to-cart"
    data-id="${escapeHtml(dish.id)}"
    data-add-btn="${escapeHtml(dish.id)}"
  >
    ${renderIcon(isAdded ? 'check' : 'add_shopping_cart', 'icon-16')}
    <span>${isAdded ? 'Added!' : 'Add to Cart'}</span>
  </button>`;
}

function renderHomeDishCard(dish) {
  return `<article class="card dish-card">
    ${renderSafeImage({
      src: dish.imageUrl,
      alt: dish.name,
      className: `dish-img${dish.available ? '' : ' dish-img-dim'}`,
    })}
    <div class="dish-body">
      <header class="row-between row-start gap-sm">
        <h3 class="t-title-md c-card">${escapeHtml(dish.name)}</h3>
        <span class="t-label-lg tabular shrink-0 ${dish.available ? 'c-primary' : 'c-muted'}">
          ${formatCurrency(dish.price)}
        </span>
      </header>
      <p class="t-body-sm c-muted pretty">${escapeHtml(dish.description)}</p>
    </div>
    <footer class="dish-footer">
      <span class="row gap-xs t-label-md c-surface tabular">
        ${renderIcon('star', 'icon-16 icon-filled icon-star')}
        ${Number(dish.rating).toFixed(1)} (${Number(dish.reviewCount)})
      </span>
      ${renderAddButton(dish, 'Sold Out')}
    </footer>
  </article>`;
}

export function renderCustomerHomePage() {
  const activeCategories = store.getActiveCategories();
  const popularDishes = store.state.products.filter((p) => p.section === 'popular').slice(0, 3);
  const recommendedDishes = store.state.products.filter((p) => p.section !== 'popular').slice(0, 3);

  const inner = `<main class="container cust-main stack-section">
    <section class="hero-banner">
      ${renderSafeImage({
        src: IMAGES.heroFeast,
        alt: 'Appetizing Indian food spread with biryani, paneer butter masala, and naan',
        fallbackVariant: 'hero',
        className: 'auth-visual-img',
      })}
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero-content stack-md">
        <span class="badge badge-orange-solid self-start">Fresh from our kitchen</span>
        <h1 class="t-display-lg c-on-dark">Delicious food, just a few clicks away.</h1>
        <p class="t-body-lg c-on-dark-90 pretty hero-subtitle">
          Handcrafted Hyderabadi biryanis, crisp dosas, rich curries, and wood-fired classics prepared fresh to order.
        </p>
        <div class="pt-xs">
          <button type="button" class="btn btn-primary btn-lg" data-action="open-full-menu">
            <span>Explore Menu</span>
            ${renderIcon('arrow_forward', 'icon-18')}
          </button>
        </div>
      </div>
    </section>

    <section>
      <form class="card search-bar-card" data-form="home-search-form">
        <div class="input-wrap flex-1">
          ${renderIcon('search', 'input-icon-left')}
          <input
            type="search"
            name="query"
            class="input input-surface input-has-left"
            placeholder="Search for biryani, masala dosa, paneer butter masala, pizza..."
            aria-label="Search menu dishes"
          />
        </div>
        <button type="submit" class="btn btn-secondary btn-md-tall">Search Menu</button>
      </form>
    </section>

    <section class="stack-lg">
      <div class="row-between gap-md">
        <h2 class="t-headline-md c-surface">Browse Categories</h2>
        <button type="button" class="btn-link" data-action="open-full-menu">View all</button>
      </div>
      <div class="category-grid">
        ${activeCategories
          .map(
            (cat) => `<button type="button" class="category-tile" data-action="open-category" data-category="${escapeHtml(cat.name)}">
              ${renderSafeImage({ src: cat.imageUrl, alt: cat.name, className: 'category-img' })}
              <span class="t-label-lg c-card text-center">${escapeHtml(cat.name)}</span>
            </button>`,
          )
          .join('')}
      </div>
    </section>

    <section class="stack-lg">
      <div class="row-between gap-md">
        <h2 class="t-headline-md c-surface">Popular Dishes</h2>
        <button type="button" class="btn-link" data-action="open-full-menu">See full menu</button>
      </div>
      <div class="dish-grid">
        ${popularDishes.map(renderHomeDishCard).join('')}
      </div>
    </section>

    ${
      recommendedDishes.length > 0
        ? `<section class="stack-lg">
            <h2 class="t-headline-md c-surface">Recommended For You</h2>
            <div class="dish-grid">
              ${recommendedDishes.map(renderHomeDishCard).join('')}
            </div>
          </section>`
        : ''
    }
  </main>`;

  return renderCustomerLayout('home', inner);
}

export function renderMenuGrid() {
  const activeNames = store.getActiveCategories().map((c) => c.name);
  if (store.ui.menuCategoryFilter !== 'All' && !activeNames.includes(store.ui.menuCategoryFilter)) {
    store.ui.menuCategoryFilter = 'All';
  }
  const q = store.ui.menuSearchQuery.trim().toLowerCase();
  const filtered = store.state.products.filter((p) => {
    if (!activeNames.includes(p.category)) return false;
    const matchesCat = store.ui.menuCategoryFilter === 'All' || p.category === store.ui.menuCategoryFilter;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    return `<div class="card empty-state">
      <span class="empty-state-icon">${renderIcon('search_off', 'icon-24')}</span>
      <div class="stack-xs">
        <h2 class="t-headline-sm c-card">No dishes found</h2>
        <p class="t-body-md c-muted">Try adjusting your search term or switching back to all menu categories.</p>
      </div>
      <button type="button" class="btn btn-primary btn-md" data-action="clear-menu-filters">Clear filters</button>
    </div>`;
  }

  return `<div class="dish-grid">
    ${filtered
      .map(
        (dish) => `<article class="card dish-card">
          ${renderSafeImage({
            src: dish.imageUrl,
            alt: dish.name,
            className: `dish-img${dish.available ? '' : ' dish-img-dim'}`,
          })}
          <div class="dish-body">
            <div class="row-between gap-sm">
              ${
                dish.available
                  ? '<span class="badge badge-tight badge-ready">Available</span>'
                  : '<span class="badge badge-tight badge-rejected">Sold Out</span>'
              }
              <span class="t-label-lg tabular ${dish.available ? 'c-primary' : 'c-muted'}">
                ${formatCurrency(dish.price)}
              </span>
            </div>
            <h2 class="t-title-md c-card">${escapeHtml(dish.name)}</h2>
            <p class="t-body-sm c-muted pretty">${escapeHtml(dish.shortDescription || dish.description)}</p>
          </div>
          <footer class="dish-footer">
            <span class="t-body-sm c-muted">${escapeHtml(dish.category)}</span>
            ${renderAddButton(dish, 'Unavailable')}
          </footer>
        </article>`,
      )
      .join('')}
  </div>`;
}

export function renderCustomerMenuPage() {
  const activeNames = store.getActiveCategories().map((c) => c.name);
  if (store.ui.menuCategoryFilter !== 'All' && !activeNames.includes(store.ui.menuCategoryFilter)) {
    store.ui.menuCategoryFilter = 'All';
  }

  const inner = `<main class="container cust-main stack-xl">
    <div class="menu-head-row">
      <div class="stack-xs">
        <h1 class="t-headline-lg c-surface">Explore Our Menu</h1>
        <p class="t-body-md c-muted">Filter by category or search for your favorite dishes.</p>
      </div>
      <div class="input-wrap menu-search-box">
        ${renderIcon('search', 'input-icon-left')}
        <input
          id="menu-search-input"
          type="search"
          class="input input-has-left"
          value="${escapeHtml(store.ui.menuSearchQuery)}"
          placeholder="Search dishes..."
          aria-label="Search dishes"
        />
      </div>
    </div>

    <div class="filter-bar" role="tablist" aria-label="Dish categories">
      <button
        type="button"
        role="tab"
        aria-selected="${store.ui.menuCategoryFilter === 'All' ? 'true' : 'false'}"
        class="filter-pill${store.ui.menuCategoryFilter === 'All' ? ' is-active' : ''}"
        data-action="set-menu-category"
        data-category="All"
      >All Dishes</button>
      ${activeNames
        .map((name) => {
          const active = store.ui.menuCategoryFilter === name;
          return `<button
            type="button"
            role="tab"
            aria-selected="${active ? 'true' : 'false'}"
            class="filter-pill${active ? ' is-active' : ''}"
            data-action="set-menu-category"
            data-category="${escapeHtml(name)}"
          >${escapeHtml(name)}</button>`;
        })
        .join('')}
    </div>

    <div id="menu-grid-slot">${renderMenuGrid()}</div>
  </main>`;

  return renderCustomerLayout('menu', inner);
}

export function renderShoppingCartPage() {
  const cartItems = store.getCartItems();
  const settings = store.state.settings;
  const totals = calculateTotals(
    cartItems.map((c) => ({ price: c.product.price, quantity: c.quantity })),
    settings,
    false,
  );
  const hasUnavailable = cartItems.some((c) => !c.product.available);

  const inner = `<main class="container cust-main stack-xl">
    <div class="page-head-row">
      <div class="stack-xs">
        <h1 class="t-headline-lg c-surface">Shopping Cart</h1>
        <p class="t-body-md c-muted">Review your selected dishes and adjust quantities before checkout.</p>
      </div>
      <button type="button" class="btn-link self-start self-sm-auto" data-action="navigate" data-to="/menu">
        Add more dishes
      </button>
    </div>

    ${
      cartItems.length === 0
        ? `<div class="card empty-state">
            <span class="empty-state-icon">${renderIcon('shopping_cart', 'icon-28')}</span>
            <div class="stack-xs">
              <h2 class="t-headline-md c-card">Your cart is empty</h2>
              <p class="t-body-md c-muted">Browse our freshly prepared menu and add your favorite dishes to get started.</p>
            </div>
            <button type="button" class="btn btn-primary btn-lg" data-action="navigate" data-to="/menu">
              <span>Browse Menu</span>
              ${renderIcon('arrow_forward', 'icon-18')}
            </button>
          </div>`
        : `<div class="cart-grid">
            <div class="span-lg-2 stack-md">
              ${
                hasUnavailable
                  ? renderAlert(
                      'One or more dishes in your cart are now sold out. Remove them before checking out.',
                    )
                  : ''
              }
              ${cartItems
                .map(
                  (item) => `<article class="card cart-item">
                    <div class="row gap-md min-w-0">
                      ${renderSafeImage({
                        src: item.product.imageUrl,
                        alt: item.product.name,
                        className: `cart-item-img${item.product.available ? '' : ' cart-item-img-dim'}`,
                      })}
                      <div class="stack-xs min-w-0">
                        <div class="row row-wrap gap-sm">
                          <h2 class="t-title-md c-card">${escapeHtml(item.product.name)}</h2>
                          ${!item.product.available ? '<span class="badge badge-tight badge-rejected">Sold Out</span>' : ''}
                        </div>
                        <span class="t-body-sm c-muted tabular">Unit price: ${formatCurrency(item.product.price)}</span>
                      </div>
                    </div>

                    <div class="cart-item-controls">
                      <div class="qty-stepper">
                        <button
                          type="button"
                          class="qty-btn"
                          ${item.quantity <= 1 ? 'disabled' : ''}
                          aria-label="Decrease quantity of ${escapeHtml(item.product.name)}"
                          data-action="cart-qty"
                          data-id="${escapeHtml(item.productId)}"
                          data-delta="-1"
                        >${renderIcon('remove', 'icon-18')}</button>
                        <span class="qty-val t-label-lg c-surface tabular">${item.quantity}</span>
                        <button
                          type="button"
                          class="qty-btn"
                          ${item.quantity >= 20 || !item.product.available ? 'disabled' : ''}
                          aria-label="Increase quantity of ${escapeHtml(item.product.name)}"
                          data-action="cart-qty"
                          data-id="${escapeHtml(item.productId)}"
                          data-delta="1"
                        >${renderIcon('add', 'icon-18')}</button>
                      </div>

                      <span class="line-total-w t-label-lg c-card tabular">${formatCurrency(item.lineTotal)}</span>

                      <button
                        type="button"
                        class="icon-btn-danger"
                        aria-label="Remove ${escapeHtml(item.product.name)}"
                        data-action="cart-remove"
                        data-id="${escapeHtml(item.productId)}"
                      >${renderIcon('delete', 'icon-20')}</button>
                    </div>
                  </article>`,
                )
                .join('')}
            </div>

            <aside class="card summary-card stack-md sticky-lg-summary">
              <h2 class="t-headline-sm c-card">Order Summary</h2>
              <div class="summary-lines stack-sm">
                <div class="row-between">
                  <span class="t-body-md c-muted">Subtotal</span>
                  <span class="t-label-lg c-card tabular">${formatCurrency(totals.subtotal)}</span>
                </div>
                <div class="row-between">
                  <span class="t-body-md c-muted">Delivery fee</span>
                  <span class="t-label-lg c-card tabular">${formatCurrency(totals.deliveryFee)}</span>
                </div>
                <div class="row-between">
                  <span class="t-body-md c-muted">Taxes (${Number(settings.taxRatePercent)}%)</span>
                  <span class="t-label-lg c-card tabular">${formatCurrency(totals.tax)}</span>
                </div>
              </div>
              <div class="summary-total row-between">
                <span class="t-title-md c-card">Order Total</span>
                <span class="t-headline-md c-primary tabular">${formatCurrency(totals.total)}</span>
              </div>
              <button
                type="button"
                class="btn btn-primary btn-lg btn-block"
                ${hasUnavailable ? 'disabled' : ''}
                data-action="navigate"
                data-to="/checkout"
              >
                <span>Proceed to Checkout</span>
                ${renderIcon('arrow_forward', 'icon-18')}
              </button>
            </aside>
          </div>`
    }
  </main>`;

  return renderCustomerLayout('cart', inner);
}

export function renderCheckoutSummary() {
  const cartItems = store.getCartItems();
  const settings = store.state.settings;
  const draft = store.ensureCheckoutDraft();
  const totals = calculateTotals(
    cartItems.map((c) => ({ price: c.product.price, quantity: c.quantity })),
    settings,
    draft.promoApplied,
  );

  return `<h2 class="t-headline-sm c-card">Order Summary</h2>

    <ul class="checkout-items-list">
      ${cartItems
        .map(
          (item) => `<li>
            <span class="t-body-md c-card">${item.quantity} &times; ${escapeHtml(item.product.name)}</span>
            <span class="t-label-md c-card tabular shrink-0">${formatCurrency(item.lineTotal)}</span>
          </li>`,
        )
        .join('')}
    </ul>

    <div class="stack-xs pt-xs">
      <div class="row gap-xs">
        <input
          id="promo-code-input"
          type="text"
          class="input input-surface input-sm flex-1 min-w-0"
          value="${escapeHtml(draft.promoInput)}"
          ${draft.promoApplied ? 'disabled' : ''}
          placeholder="${escapeHtml(settings.promoCode ? `Promo code (try ${settings.promoCode})` : 'Promo code')}"
          aria-label="Promo code"
        />
        ${
          draft.promoApplied
            ? '<button type="button" class="btn btn-muted btn-md-compact" data-action="remove-promo">Remove</button>'
            : '<button type="button" class="btn btn-secondary btn-md-compact" data-action="apply-promo">Apply</button>'
        }
      </div>
      ${
        draft.promoApplied
          ? `<p class="t-body-sm c-ready">${escapeHtml(settings.promoCode)} applied &mdash; ${Number(settings.promoDiscountPercent)}% off (${formatCurrency(totals.discount)} saved)</p>`
          : ''
      }
      <p id="promo-error-slot" class="t-body-sm c-error${store.ui.promoError ? '' : ' hidden'}">${escapeHtml(store.ui.promoError)}</p>
    </div>

    <div class="summary-lines stack-sm">
      <div class="row-between">
        <span class="t-body-md c-muted">Subtotal</span>
        <span class="t-label-md c-card tabular">${formatCurrency(totals.subtotal)}</span>
      </div>
      ${
        draft.promoApplied
          ? `<div class="row-between">
              <span class="t-body-md c-ready">Promo discount</span>
              <span class="t-label-md c-ready tabular">-${formatCurrency(totals.discount)}</span>
            </div>`
          : ''
      }
      <div class="row-between">
        <span class="t-body-md c-muted">Delivery fee</span>
        <span class="t-label-md c-card tabular">${formatCurrency(totals.deliveryFee)}</span>
      </div>
      <div class="row-between">
        <span class="t-body-md c-muted">Taxes (${Number(settings.taxRatePercent)}%)</span>
        <span class="t-label-md c-card tabular">${formatCurrency(totals.tax)}</span>
      </div>
    </div>

    <div class="summary-total row-between">
      <span class="t-title-md c-card">Total Amount</span>
      <span class="t-headline-md c-primary tabular">${formatCurrency(totals.total)}</span>
    </div>

    <button
      type="submit"
      class="btn btn-primary btn-lg btn-block"
      ${!settings.acceptingOrders || cartItems.length === 0 ? 'disabled' : ''}
    >Place Order</button>`;
}

export function renderCheckoutPage() {
  const cartItems = store.getCartItems();
  const settings = store.state.settings;
  const saved = store.getSavedAddresses();
  const homePreset = saved.find((a) => a.key === 'home');
  const officePreset = saved.find((a) => a.key === 'office');
  const draft = store.ensureCheckoutDraft();
  const isConfirmed = Boolean(store.ui.modal && store.ui.modal.type === 'order-confirmed');

  const paymentOptions = [
    { key: PaymentMethod.UPI, icon: 'qr_code_2', title: 'UPI / QR', subtitle: 'Instant pay' },
    { key: PaymentMethod.CARD, icon: 'credit_card', title: 'Card', subtitle: 'Visa / RuPay' },
    { key: PaymentMethod.CASH, icon: 'payments', title: 'Cash', subtitle: 'On delivery' },
  ];

  const inner = `<main class="container cust-main stack-xl">
    <div>
      <button type="button" class="btn-link" data-action="navigate" data-to="/cart">
        ${renderIcon('arrow_back', 'icon-18')}
        <span>Back to Cart</span>
      </button>
    </div>

    <div class="stack-xs">
      <h1 class="t-headline-lg c-surface">Checkout</h1>
      <p class="t-body-md c-muted">Confirm your delivery address and review your order before placing it.</p>
    </div>

    ${
      cartItems.length === 0 && !isConfirmed
        ? `<div class="card empty-state">
            <h2 class="t-headline-sm c-card">Your cart is currently empty</h2>
            <p class="t-body-md c-muted">Add at least one dish to proceed with checkout.</p>
            <button type="button" class="btn btn-primary btn-lg" data-action="navigate" data-to="/menu">Explore Menu</button>
          </div>`
        : `<form id="checkout-form" class="cart-grid" data-form="checkout-form" novalidate>
            <section class="card checkout-card span-lg-2 stack-lg">
              ${
                !settings.acceptingOrders
                  ? renderAlert(
                      'The kitchen is currently paused for new orders. Please check back shortly.',
                      'warning',
                    )
                  : ''
              }
              <div id="checkout-error-slot">${renderAlert(store.ui.checkoutError)}</div>

              <div class="checkout-address-head">
                <h2 class="t-headline-sm c-card">Delivery Address</h2>
                <div class="filter-bar gap-xs" role="group" aria-label="Saved addresses">
                  ${
                    homePreset
                      ? `<button type="button" class="filter-pill filter-pill-sm${draft.preset === 'home' ? ' is-active' : ''}" data-action="select-address-preset" data-preset="home">Home</button>`
                      : ''
                  }
                  ${
                    officePreset
                      ? `<button type="button" class="filter-pill filter-pill-sm${draft.preset === 'office' ? ' is-active' : ''}" data-action="select-address-preset" data-preset="office">Office</button>`
                      : ''
                  }
                  <button type="button" class="filter-pill filter-pill-sm${draft.preset === 'new' ? ' is-active' : ''}" data-action="select-address-preset" data-preset="new">New Address</button>
                </div>
              </div>

              <div class="form-grid-2">
                <label class="field">
                  <span class="field-label">Recipient name</span>
                  <input type="text" name="recipientName" class="input" value="${escapeHtml(draft.recipientName)}" required />
                </label>
                <label class="field">
                  <span class="field-label">Phone number</span>
                  <input type="tel" name="phone" class="input" value="${escapeHtml(draft.phone)}" required />
                </label>
              </div>

              <label class="field">
                <span class="field-label">Street address &amp; apartment</span>
                <input type="text" name="street" class="input" value="${escapeHtml(draft.street)}" required />
              </label>

              <div class="form-grid-3">
                <label class="field">
                  <span class="field-label">City</span>
                  <input type="text" name="city" class="input" value="${escapeHtml(draft.city)}" required />
                </label>
                <label class="field">
                  <span class="field-label">State</span>
                  <input type="text" name="state" class="input" value="${escapeHtml(draft.state)}" required />
                </label>
                <label class="field">
                  <span class="field-label">PIN / ZIP code</span>
                  <input type="text" name="pin" class="input" value="${escapeHtml(draft.pin)}" required />
                </label>
              </div>

              <label class="field">
                <span class="field-label">Delivery instructions (optional)</span>
                <textarea name="instructions" rows="2" class="textarea" placeholder="Leave at the front desk or ring the bell twice">${escapeHtml(draft.instructions)}</textarea>
              </label>

              <div class="payment-section stack-sm">
                <h3 class="t-title-md c-card">Payment Method</h3>
                <div class="payment-grid">
                  ${paymentOptions
                    .map((opt) => {
                      const active = draft.paymentMethod === opt.key;
                      return `<button
                        type="button"
                        class="payment-option${active ? ' is-active' : ''}"
                        aria-pressed="${active ? 'true' : 'false'}"
                        data-action="select-payment"
                        data-method="${opt.key}"
                      >
                        ${renderIcon(opt.icon, 'icon-20')}
                        <div>
                          <span class="t-label-md block">${escapeHtml(opt.title)}</span>
                          <span class="t-body-sm payment-sub">${escapeHtml(opt.subtitle)}</span>
                        </div>
                      </button>`;
                    })
                    .join('')}
                </div>
              </div>
            </section>

            <aside id="checkout-summary-slot" class="card summary-card stack-md sticky-lg-summary">
              ${renderCheckoutSummary()}
            </aside>
          </form>`
    }
  </main>`;

  return renderCustomerLayout(null, inner);
}

const TIMELINE_STEPS = [
  { key: OrderStatus.PLACED, label: 'PLACED', icon: 'receipt_long', done: 'dot-done-ready', active: 'dot-active-placed' },
  { key: OrderStatus.ACCEPTED, label: 'ACCEPTED', icon: 'thumb_up', done: 'dot-done-accepted', active: 'dot-active-accepted' },
  { key: OrderStatus.PREPARING, label: 'PREPARING', icon: 'skillet', done: 'dot-done-preparing', active: 'dot-active-preparing' },
  { key: OrderStatus.READY, label: 'READY', icon: 'takeout_dining', done: 'dot-done-ready', active: 'dot-active-ready' },
  { key: OrderStatus.COMPLETED, label: 'COMPLETED', icon: 'home', done: 'dot-done-ready', active: 'dot-active-ready' },
];

const STEP_INDEX = {
  [OrderStatus.PLACED]: 0,
  [OrderStatus.ACCEPTED]: 1,
  [OrderStatus.PREPARING]: 2,
  [OrderStatus.READY]: 3,
  [OrderStatus.COMPLETED]: 4,
  [OrderStatus.REJECTED]: -1,
};

function getStepSubtitle(order, step, currentIndex, idx) {
  if (idx > currentIndex) return 'Pending';
  switch (step) {
    case OrderStatus.PLACED:
      return order.timestamps.placedAt;
    case OrderStatus.ACCEPTED:
      return order.timestamps.acceptedAt || 'Confirmed';
    case OrderStatus.PREPARING:
      return order.status === OrderStatus.PREPARING
        ? order.timestamps.preparingAt || 'In kitchen now'
        : order.timestamps.preparingAt || 'Done';
    case OrderStatus.READY:
      return order.timestamps.readyAt || 'Ready for handoff';
    case OrderStatus.COMPLETED:
      return order.timestamps.completedAt || 'Delivered';
    default:
      return '';
  }
}

export function renderCustomerOrdersPage() {
  const user = store.getCurrentUser();
  const customerOrders = store.state.orders.filter((o) => user && o.customerId === user.id);
  const selectedId = store.ui.selectedOrderId;

  const defaultTracked =
    customerOrders.find((o) => o.status !== OrderStatus.REJECTED && o.status !== OrderStatus.COMPLETED) ||
    customerOrders.find((o) => o.status !== OrderStatus.REJECTED) ||
    null;

  const trackedOrder =
    (selectedId && customerOrders.find((o) => o.id === selectedId && o.status !== OrderStatus.REJECTED)) ||
    defaultTracked;

  const rejectedOrder =
    (selectedId && customerOrders.find((o) => o.id === selectedId && o.status === OrderStatus.REJECTED)) ||
    customerOrders.find((o) => o.status === OrderStatus.REJECTED) ||
    null;

  const currentStepIndex = trackedOrder ? STEP_INDEX[trackedOrder.status] : -1;

  const inner = `<main class="container cust-main stack-xl">
    <div class="stack-xs">
      <h1 class="t-headline-lg c-surface">My Orders</h1>
      <p class="t-body-md c-muted">Track active orders in real time or review past order history.</p>
    </div>

    ${
      customerOrders.length === 0
        ? `<div class="card empty-state">
            <span class="empty-state-icon">${renderIcon('receipt_long', 'icon-28')}</span>
            <div class="stack-xs">
              <h2 class="t-headline-md c-card">No orders yet</h2>
              <p class="t-body-md c-muted">Once you place an order, you can track every step from kitchen prep to delivery here.</p>
            </div>
            <button type="button" class="btn btn-primary btn-lg" data-action="navigate" data-to="/menu">Explore Menu</button>
          </div>`
        : `${
            trackedOrder
              ? `<section id="tracking-panel" class="card tracking-card stack-lg">
                  <div class="tracking-head">
                    <div class="row row-wrap gap-md">
                      <span class="t-mono order-id-chip tabular">${escapeHtml(trackedOrder.orderNumber)}</span>
                      <div>
                        <h2 class="t-headline-sm c-card">Live Order Tracking</h2>
                        <p class="t-body-sm c-muted">
                          Placed ${escapeHtml(trackedOrder.placedDateLabel)} at ${escapeHtml(trackedOrder.placedTimeLabel)}${
                            trackedOrder.status !== OrderStatus.COMPLETED && trackedOrder.estimatedArrival
                              ? ` &bull; Estimated arrival ${escapeHtml(trackedOrder.estimatedArrival)}`
                              : ''
                          }
                        </p>
                      </div>
                    </div>
                    <div class="self-start self-sm-center">${renderOrderStatusBadge(trackedOrder.status)}</div>
                  </div>

                  <div class="timeline-grid">
                    ${TIMELINE_STEPS.map((step, idx) => {
                      const isCompleted =
                        idx < currentStepIndex ||
                        (idx === currentStepIndex && trackedOrder.status === OrderStatus.COMPLETED);
                      const isCurrent =
                        idx === currentStepIndex && trackedOrder.status !== OrderStatus.COMPLETED;
                      const dotCls = isCompleted ? step.done : isCurrent ? step.active : '';
                      const labelCls = isCompleted ? 'c-card' : isCurrent ? 'c-primary' : 'c-muted';
                      return `<div class="timeline-step">
                        <span class="timeline-dot ${dotCls}">${renderIcon(isCompleted ? 'check' : step.icon, 'icon-18')}</span>
                        <div>
                          <p class="t-label-md ${labelCls}">${step.label}</p>
                          <p class="t-body-sm c-muted tabular">${escapeHtml(getStepSubtitle(trackedOrder, step.key, currentStepIndex, idx))}</p>
                        </div>
                      </div>`;
                    }).join('')}
                  </div>
                </section>`
              : ''
          }

          ${
            rejectedOrder
              ? `<section id="rejected-panel" class="rejected-banner">
                  <div class="row-start gap-md">
                    <span class="rejected-icon">${renderIcon('cancel', 'icon-20')}</span>
                    <div class="stack-xs">
                      <div class="row row-wrap gap-sm">
                        <h3 class="t-title-md c-on-error-container">Order ${escapeHtml(rejectedOrder.orderNumber)} Rejected</h3>
                        <span class="badge badge-tight badge-error-solid">Rejected</span>
                      </div>
                      <p class="t-body-md c-on-error-container">
                        <strong>Rejection reason:</strong>
                        ${escapeHtml(
                          rejectedOrder.rejectionReason ||
                            `Order declined by restaurant. A refund of ${formatCurrency(rejectedOrder.total)} has been initiated.`,
                        )}
                      </p>
                    </div>
                  </div>
                  <button type="button" class="btn btn-card btn-md self-start self-sm-center" data-action="navigate" data-to="/menu">
                    Reorder Similar
                  </button>
                </section>`
              : ''
          }

          <section class="stack-md">
            <h2 class="t-headline-md c-surface">Order History</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th scope="col">Order ID</th>
                    <th scope="col">Order Date</th>
                    <th scope="col" class="th-wrap">Products</th>
                    <th scope="col">Total Amount</th>
                    <th scope="col">Current Status</th>
                    <th scope="col" class="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${customerOrders
                    .map(
                      (order) => `<tr>
                        <td class="nowrap"><span class="t-mono c-card tabular">${escapeHtml(order.orderNumber)}</span></td>
                        <td class="nowrap"><span class="t-body-md c-muted tabular">${escapeHtml(order.placedDateLabel)}</span></td>
                        <td><span class="t-body-md c-card">${escapeHtml(formatOrderItemsInline(order.items, false))}</span></td>
                        <td class="nowrap"><span class="t-label-md c-card tabular">${formatCurrency(order.total)}</span></td>
                        <td class="nowrap">${renderOrderStatusBadge(order.status)}</td>
                        <td class="text-right nowrap">
                          <button type="button" class="btn btn-surface btn-sm" data-action="view-customer-order" data-id="${escapeHtml(order.id)}">
                            View Details
                          </button>
                        </td>
                      </tr>`,
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
    }
  </main>`;

  return renderCustomerLayout('orders', inner);
}
