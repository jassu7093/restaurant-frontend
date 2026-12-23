import {
  renderIcon,
  renderKitchenPortalPopover,
  renderOrderStatusBadge,
  renderOwnerLayout,
  renderSafeImage,
} from './components.js';
import {
  BASELINE_KPI,
  BASELINE_POPULAR_COUNTS,
  BASELINE_WEEKLY_SALES,
  OrderStatus,
  PrepStage,
  SEED_ORDERS,
  UserRole,
} from './data.js';
import { store } from './store.js';
import {
  escapeHtml,
  formatCurrency,
  formatCurrentTimeLabel,
  formatOrderItemsInline,
  formatWholeCurrency,
  roundedTopRectPath,
} from './utils.js';

const SEED_ORDER_IDS = new Set(SEED_ORDERS.map((o) => o.id));

/* ==========================================================================
   Kitchen Display
   ========================================================================== */

export function renderKitchenDashboardPage() {
  const user = store.getCurrentUser();
  const orders = store.state.orders;
  const portalOpen = store.ui.openPopover === 'kitchen-portal';

  const accepted = orders
    .filter((o) => o.status === OrderStatus.ACCEPTED)
    .sort((a, b) => a.orderNumber.localeCompare(b.orderNumber));
  const preparing = orders
    .filter((o) => o.status === OrderStatus.PREPARING)
    .sort((a, b) => b.orderNumber.localeCompare(a.orderNumber));
  const ready = orders
    .filter((o) => o.status === OrderStatus.READY)
    .sort((a, b) => b.orderNumber.localeCompare(a.orderNumber));

  return `<div class="app-shell">
    <header class="kitchen-header">
      <div class="popover-anchor" data-popover-root="kitchen-portal">
        <button
          type="button"
          class="kitchen-brand-btn"
          aria-expanded="${portalOpen ? 'true' : 'false'}"
          aria-haspopup="menu"
          data-action="toggle-popover"
          data-popover="kitchen-portal"
        >
          <span class="brand-mark">${renderIcon('skillet', 'icon-20')}</span>
          <div>
            <span class="t-headline-sm c-on-dark block leading-tight nowrap">FoodHub Kitchen</span>
            <span class="t-body-sm c-on-dark-75 nowrap">
              ${escapeHtml((user && user.name) || 'Chef Arjun Nair')} &bull; ${escapeHtml((user && user.shiftLabel) || 'Lunch Service')}
            </span>
          </div>
        </button>
        <div id="kitchen-portal-popover-slot">${renderKitchenPortalPopover()}</div>
      </div>

      <div class="row gap-md">
        <span id="kitchen-clock" class="t-mono kitchen-clock tabular">${escapeHtml(formatCurrentTimeLabel())}</span>
        <button type="button" class="kitchen-logout" data-action="logout">
          ${renderIcon('logout', 'icon-18')}
          <span>Logout</span>
        </button>
      </div>
    </header>

    <main class="kitchen-main">
      <section class="kitchen-kpi-grid">
        <div class="kitchen-kpi kitchen-kpi-accepted">
          <div>
            <span class="t-label-md block">New Orders</span>
            <span class="t-headline-lg c-accepted tabular">${accepted.length}</span>
          </div>
          <span class="kitchen-kpi-icon kitchen-kpi-icon-accepted">${renderIcon('inbox', 'icon-20')}</span>
        </div>
        <div class="kitchen-kpi kitchen-kpi-preparing">
          <div>
            <span class="t-label-md block">Preparing Orders</span>
            <span class="t-headline-lg c-preparing tabular">${preparing.length}</span>
          </div>
          <span class="kitchen-kpi-icon kitchen-kpi-icon-preparing">${renderIcon('local_fire_department', 'icon-20')}</span>
        </div>
        <div class="kitchen-kpi kitchen-kpi-ready">
          <div>
            <span class="t-label-md block">Ready Orders</span>
            <span class="t-headline-lg c-ready tabular">${ready.length}</span>
          </div>
          <span class="kitchen-kpi-icon kitchen-kpi-icon-ready">${renderIcon('check_circle', 'icon-20')}</span>
        </div>
      </section>

      <section class="kitchen-board">
        <div class="card kitchen-col stack-md">
          <header class="kitchen-col-head row-between">
            <div class="row gap-sm">
              <span class="kitchen-dot kitchen-dot-accepted" aria-hidden="true"></span>
              <h2 class="t-title-md c-card">ACCEPTED ORDERS</h2>
            </div>
            <span class="badge badge-tight badge-accepted">Blue</span>
          </header>
          <div class="stack-md">
            ${
              accepted.length === 0
                ? '<p class="kitchen-empty t-body-sm c-muted">No new orders waiting to start.</p>'
                : accepted
                    .map(
                      (order) => `<article class="kitchen-ticket kitchen-ticket-accepted stack-sm">
                        <div class="row-between">
                          <span class="t-mono t-mono-bold c-accepted tabular">${escapeHtml(order.orderNumber)}</span>
                          <span class="t-body-sm c-muted tabular">${escapeHtml(order.placedTimeLabel)}</span>
                        </div>
                        <p class="t-label-md c-card">${escapeHtml(order.customerName)}</p>
                        <ul class="kitchen-ticket-items stack-xs t-body-md c-card">
                          ${order.items.map((item) => `<li>${item.quantity} &times; ${escapeHtml(item.name)}</li>`).join('')}
                        </ul>
                        ${
                          order.address.instructions
                            ? `<p class="kitchen-ticket-note t-body-sm c-muted">Note: ${escapeHtml(order.address.instructions)}</p>`
                            : ''
                        }
                        <button type="button" class="btn btn-accepted btn-block mt-xs" data-action="start-preparing" data-id="${escapeHtml(order.id)}">
                          Start Preparing
                        </button>
                      </article>`,
                    )
                    .join('')
            }
          </div>
        </div>

        <div class="card kitchen-col stack-md">
          <header class="kitchen-col-head row-between">
            <div class="row gap-sm">
              <span class="kitchen-dot kitchen-dot-preparing" aria-hidden="true"></span>
              <h2 class="t-title-md c-card">PREPARING ORDERS</h2>
            </div>
            <span class="badge badge-tight badge-preparing">Orange</span>
          </header>
          <div class="stack-md">
            ${
              preparing.length === 0
                ? '<p class="kitchen-empty t-body-sm c-muted">No orders currently on the line.</p>'
                : preparing
                    .map(
                      (order) => `<article class="kitchen-ticket kitchen-ticket-preparing stack-sm">
                        <div class="row-between gap-sm">
                          <span class="t-mono t-mono-bold c-preparing tabular">${escapeHtml(order.orderNumber)}</span>
                          <button
                            type="button"
                            class="prep-stage-btn"
                            title="Toggle between On Stove and Plating"
                            data-action="toggle-prep-stage"
                            data-id="${escapeHtml(order.id)}"
                          >${escapeHtml(order.prepStage || PrepStage.ON_STOVE)}</button>
                        </div>
                        <ul class="kitchen-ticket-items stack-xs t-body-md c-card">
                          ${order.items.map((item) => `<li>${item.quantity} &times; ${escapeHtml(item.name)}</li>`).join('')}
                        </ul>
                        ${
                          order.address.instructions
                            ? `<p class="kitchen-ticket-note t-body-sm c-muted">Note: ${escapeHtml(order.address.instructions)}</p>`
                            : ''
                        }
                        <button type="button" class="btn btn-preparing btn-block mt-xs" data-action="mark-ready" data-id="${escapeHtml(order.id)}">
                          Mark as Ready
                        </button>
                      </article>`,
                    )
                    .join('')
            }
          </div>
        </div>

        <div class="card kitchen-col stack-md">
          <header class="kitchen-col-head row-between">
            <div class="row gap-sm">
              <span class="kitchen-dot kitchen-dot-ready" aria-hidden="true"></span>
              <h2 class="t-title-md c-card">READY ORDERS</h2>
            </div>
            <span class="badge badge-tight badge-ready">Green</span>
          </header>
          <div class="stack-md">
            ${
              ready.length === 0
                ? '<p class="kitchen-empty t-body-sm c-muted">No orders awaiting pickup.</p>'
                : ready
                    .map(
                      (order) => `<article class="kitchen-ticket kitchen-ticket-ready stack-sm">
                        <div class="row-between gap-sm">
                          <span class="t-mono t-mono-bold c-ready tabular">${escapeHtml(order.orderNumber)}</span>
                          <span class="badge badge-tight badge-ready">Ready for Pickup</span>
                        </div>
                        <ul class="kitchen-ticket-items stack-xs t-body-md c-card">
                          ${order.items.map((item) => `<li>${item.quantity} &times; ${escapeHtml(item.name)}</li>`).join('')}
                        </ul>
                      </article>`,
                    )
                    .join('')
            }
          </div>
        </div>
      </section>
    </main>
  </div>`;
}

/* ==========================================================================
   Owner Dashboard
   ========================================================================== */

export function renderOwnerDashboardPage() {
  const orders = store.state.orders;
  const totalOrders = BASELINE_KPI.historicalTotalOrders + orders.length;
  const todayOrders = BASELINE_KPI.historicalTodayOrders + orders.filter((o) => o.isToday).length;
  const liveRevenue = orders
    .filter((o) => o.status !== OrderStatus.REJECTED)
    .reduce((sum, o) => sum + o.total, 0);
  const totalRevenue = BASELINE_KPI.historicalRevenue + liveRevenue;
  const pendingOrders = orders.filter((o) => o.status === OrderStatus.PLACED).length;

  const newTodayOrders = orders.filter(
    (o) => !SEED_ORDER_IDS.has(o.id) && o.status !== OrderStatus.REJECTED,
  );
  const extraRevenue = newTodayOrders.reduce((s, o) => s + o.total, 0);
  const extraCount = newTodayOrders.length;

  const weekRows = BASELINE_WEEKLY_SALES.map((d) =>
    d.day === 'Thu'
      ? { ...d, revenue: Math.round(d.revenue + extraRevenue), orders: d.orders + extraCount }
      : d,
  );
  const maxRev = Math.max(...weekRows.map((r) => r.revenue), 1);
  const totalWeek = weekRows.reduce((s, r) => s + r.revenue, 0);
  const bars = weekRows.map((r) => ({ ...r, heightPx: Math.round((r.revenue / maxRev) * 170) }));

  const counts = { ...BASELINE_POPULAR_COUNTS };
  for (const order of orders) {
    if (SEED_ORDER_IDS.has(order.id) || order.status === OrderStatus.REJECTED) continue;
    for (const item of order.items) {
      counts[item.name] = (counts[item.name] || 0) + item.quantity;
    }
  }
  const sortedPop = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const sumTop = sortedPop.reduce((s, [, c]) => s + c, 0) || 1;
  const fills = ['fill-primary', 'fill-orange', 'fill-secondary', 'fill-outline'];
  const popularProducts = sortedPop.map(([name, count], idx) => ({
    name,
    pct: Math.round((count / sumTop) * 100),
    fillClass: fills[idx] || 'fill-outline',
    isLead: idx === 0,
  }));

  const recentOrders = [...orders]
    .sort((a, b) => b.orderNumber.localeCompare(a.orderNumber))
    .slice(0, 5);

  const inner = `<main class="owner-main">
    <div class="stack-xs">
      <h1 class="t-headline-lg c-surface">Dashboard Overview</h1>
      <p class="t-body-md c-muted">Real-time restaurant performance, revenue analytics, and incoming orders.</p>
    </div>

    <div class="kpi-grid">
      <article class="card kpi-card">
        <header class="row-between">
          <span class="t-label-md c-muted">Total Orders</span>
          <span class="kpi-icon kpi-icon-primary">${renderIcon('shopping_bag', 'icon-20')}</span>
        </header>
        <div>
          <p class="t-headline-lg c-card tabular">${totalOrders.toLocaleString('en-US')}</p>
          <p class="t-body-sm c-ready">+8.2% vs last month</p>
        </div>
      </article>

      <article class="card kpi-card">
        <header class="row-between">
          <span class="t-label-md c-muted">Today's Orders</span>
          <span class="kpi-icon kpi-icon-accepted">${renderIcon('receipt_long', 'icon-20')}</span>
        </header>
        <div>
          <p class="t-headline-lg c-card tabular">${todayOrders.toLocaleString('en-US')}</p>
          <p class="t-body-sm c-ready">+12.4% from yesterday</p>
        </div>
      </article>

      <article class="card kpi-card">
        <header class="row-between">
          <span class="t-label-md c-muted">Total Revenue</span>
          <span class="kpi-icon kpi-icon-ready">${renderIcon('payments', 'icon-20')}</span>
        </header>
        <div>
          <p class="t-headline-lg c-card tabular">${formatWholeCurrency(totalRevenue)}</p>
          <p class="t-body-sm c-ready">+15.1% vs last month</p>
        </div>
      </article>

      <article class="card kpi-card">
        <header class="row-between">
          <span class="t-label-md c-muted">Pending Orders</span>
          <span class="kpi-icon kpi-icon-warning">${renderIcon('pending_actions', 'icon-20')}</span>
        </header>
        <div>
          <p class="t-headline-lg c-card tabular">${pendingOrders}</p>
          <button type="button" class="btn-link-warning" data-action="navigate" data-to="/owner/orders">
            ${pendingOrders === 0 ? 'All orders reviewed' : 'Awaiting owner review'}
          </button>
        </div>
      </article>
    </div>

    <div class="charts-grid">
      <section class="card chart-card span-lg-2 stack-md">
        <div class="row-between row-wrap gap-sm">
          <div>
            <h2 class="t-headline-sm c-card">Sales Analytics</h2>
            <p class="t-body-sm c-muted">Weekly revenue performance (Mon &ndash; Sun)</p>
          </div>
          <span class="t-label-md c-primary tabular">${formatWholeCurrency(totalWeek)} this week</span>
        </div>

        <div class="chart-bars">
          ${bars
            .map((bar) => {
              const fillCls =
                bar.tone === 'primary'
                  ? 'fill-primary'
                  : bar.tone === 'orange'
                    ? 'fill-orange'
                    : 'fill-soft';
              return `<div
                class="chart-col"
                tabindex="0"
                aria-label="${bar.day}: ${formatWholeCurrency(bar.revenue)}, ${bar.orders} orders"
              >
                <div class="chart-tooltip">
                  <span class="t-label-sm tabular">${formatWholeCurrency(bar.revenue)} &middot; ${bar.orders}</span>
                </div>
                <div class="chart-svg-wrap">
                  <svg viewBox="0 0 44 180" preserveAspectRatio="none" class="chart-svg" aria-hidden="true">
                    <path d="${roundedTopRectPath(180 - bar.heightPx, bar.heightPx)}" class="chart-bar-path ${fillCls}"></path>
                  </svg>
                </div>
                <span class="t-body-sm c-muted">${bar.day}</span>
              </div>`;
            })
            .join('')}
        </div>
      </section>

      <section class="card chart-card stack-md">
        <div>
          <h2 class="t-headline-sm c-card">Popular Products</h2>
          <p class="t-body-sm c-muted">Share of orders this week</p>
        </div>
        <div class="stack-md">
          ${popularProducts
            .map(
              (item) => `<div class="stack-xs">
                <div class="row-between gap-sm">
                  <span class="t-label-md c-card truncate">${escapeHtml(item.name)}</span>
                  <span class="t-label-md tabular shrink-0 ${item.isLead ? 'c-primary' : 'c-card'}">${item.pct}%</span>
                </div>
                <div class="pop-track">
                  <svg viewBox="0 0 100 10" preserveAspectRatio="none" class="chart-svg" aria-hidden="true">
                    <rect x="0" y="0" width="${item.pct}" height="10" rx="5" class="${item.fillClass}"></rect>
                  </svg>
                </div>
              </div>`,
            )
            .join('')}
        </div>
      </section>
    </div>

    <section class="stack-md">
      <div class="row-between gap-sm">
        <h2 class="t-headline-sm c-surface">Recent Orders</h2>
        <button type="button" class="btn-link" data-action="navigate" data-to="/owner/orders">
          Manage all orders
        </button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Order ID</th>
              <th scope="col">Customer</th>
              <th scope="col" class="th-wrap">Items</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            ${recentOrders
              .map(
                (order) => `<tr class="row-clickable" data-action="navigate" data-to="/owner/orders">
                  <td class="nowrap"><span class="t-mono c-card tabular">${escapeHtml(order.orderNumber)}</span></td>
                  <td class="nowrap"><span class="t-body-md c-card">${escapeHtml(order.customerName)}</span></td>
                  <td><span class="t-body-md c-muted">${escapeHtml(formatOrderItemsInline(order.items, false))}</span></td>
                  <td class="nowrap"><span class="t-label-md c-card tabular">${formatCurrency(order.total)}</span></td>
                  <td class="nowrap">${renderOrderStatusBadge(order.status)}</td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  </main>`;

  return renderOwnerLayout('dashboard', inner);
}

/* ==========================================================================
   Owner Order Management
   ========================================================================== */

const STATUS_PRIORITY = {
  [OrderStatus.PLACED]: 0,
  [OrderStatus.READY]: 1,
  [OrderStatus.PREPARING]: 2,
  [OrderStatus.ACCEPTED]: 3,
  [OrderStatus.COMPLETED]: 4,
  [OrderStatus.REJECTED]: 5,
};

const ORDER_FILTERS = [
  { key: 'ALL', label: 'All Orders' },
  { key: OrderStatus.PLACED, label: 'Placed' },
  { key: OrderStatus.ACCEPTED, label: 'Accepted' },
  { key: OrderStatus.PREPARING, label: 'Preparing' },
  { key: OrderStatus.READY, label: 'Ready' },
  { key: OrderStatus.COMPLETED, label: 'Completed' },
  { key: OrderStatus.REJECTED, label: 'Rejected' },
];

export function renderOwnerOrdersTable() {
  const q = store.ui.ownerSearchQuery.trim().toLowerCase();
  const filter = store.ui.ownerOrderFilter;
  const filtered = store.state.orders
    .filter((o) => {
      if (filter !== 'ALL' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.shortAddress.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      const diff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      return diff !== 0 ? diff : b.orderNumber.localeCompare(a.orderNumber);
    });

  return `<div class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Order ID</th>
          <th scope="col">Customer</th>
          <th scope="col" class="th-wrap">Ordered Items</th>
          <th scope="col">Total</th>
          <th scope="col">Delivery Address</th>
          <th scope="col">Order Date</th>
          <th scope="col">Status</th>
          <th scope="col" class="text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${
          filtered.length === 0
            ? `<tr>
                <td colspan="8" class="td-empty">
                  <p class="t-body-md c-muted">No orders match the current filter.</p>
                  ${
                    filter !== 'ALL' || store.ui.ownerSearchQuery
                      ? '<button type="button" class="btn-link btn-link-sm mt-sm" data-action="reset-owner-order-filters">Reset filters</button>'
                      : ''
                  }
                </td>
              </tr>`
            : filtered
                .map(
                  (order) => `<tr>
                    <td class="nowrap"><span class="t-mono c-card tabular">${escapeHtml(order.orderNumber)}</span></td>
                    <td class="nowrap"><span class="t-body-md c-card">${escapeHtml(order.customerName)}</span></td>
                    <td class="td-items"><span class="t-body-sm c-muted">${escapeHtml(formatOrderItemsInline(order.items, true))}</span></td>
                    <td class="nowrap"><span class="t-label-md c-card tabular">${formatCurrency(order.total)}</span></td>
                    <td class="nowrap"><span class="t-body-sm c-muted">${escapeHtml(order.shortAddress)}</span></td>
                    <td class="nowrap"><span class="t-body-sm c-muted tabular">${escapeHtml(order.placedFullLabel)}</span></td>
                    <td class="nowrap">${renderOrderStatusBadge(order.status)}</td>
                    <td class="nowrap">
                      <div class="action-group">
                        <button type="button" class="btn btn-surface btn-sm" data-action="view-owner-order" data-id="${escapeHtml(order.id)}">View Order</button>
                        ${
                          order.status === OrderStatus.PLACED
                            ? `<button type="button" class="btn btn-primary btn-sm" data-action="accept-order" data-id="${escapeHtml(order.id)}">Accept Order</button>
                               <button type="button" class="btn btn-danger btn-sm" data-action="open-reject-modal" data-id="${escapeHtml(order.id)}">Reject Order</button>`
                            : ''
                        }
                        ${
                          order.status === OrderStatus.READY
                            ? `<button type="button" class="btn btn-success btn-sm" data-action="complete-order" data-id="${escapeHtml(order.id)}">Complete Order</button>`
                            : ''
                        }
                      </div>
                    </td>
                  </tr>`,
                )
                .join('')
        }
      </tbody>
    </table>
  </div>`;
}

export function renderOwnerOrdersPage() {
  const counts = {
    ALL: store.state.orders.length,
    [OrderStatus.PLACED]: 0,
    [OrderStatus.ACCEPTED]: 0,
    [OrderStatus.PREPARING]: 0,
    [OrderStatus.READY]: 0,
    [OrderStatus.COMPLETED]: 0,
    [OrderStatus.REJECTED]: 0,
  };
  for (const o of store.state.orders) counts[o.status] += 1;

  const inner = `<main class="owner-main">
    <div class="stack-xs">
      <h1 class="t-headline-lg c-surface">Order Management</h1>
      <p class="t-body-md c-muted">Accept incoming orders, reject with a reason, or complete orders marked ready by kitchen staff.</p>
    </div>

    <div class="filter-bar" role="tablist" aria-label="Filter orders by status">
      ${ORDER_FILTERS.map((opt) => {
        const active = store.ui.ownerOrderFilter === opt.key;
        return `<button
          type="button"
          role="tab"
          aria-selected="${active ? 'true' : 'false'}"
          class="filter-pill${active ? ' is-active' : ''}"
          data-action="set-owner-order-filter"
          data-filter="${opt.key}"
        >${escapeHtml(opt.label)} (${counts[opt.key]})</button>`;
      }).join('')}
    </div>

    <div id="owner-table-slot">${renderOwnerOrdersTable()}</div>
  </main>`;

  return renderOwnerLayout('orders', inner);
}

/* ==========================================================================
   Owner Product Management
   ========================================================================== */

export function renderOwnerProductsTable() {
  const q = store.ui.ownerSearchQuery.trim().toLowerCase();
  const filtered = q
    ? store.state.products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
      )
    : store.state.products;

  return `<div class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Category</th>
          <th scope="col">Price</th>
          <th scope="col">Availability</th>
          <th scope="col" class="text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${
          filtered.length === 0
            ? `<tr>
                <td colspan="5" class="td-empty">
                  <p class="t-body-md c-muted">No products match your search.</p>
                  ${
                    store.ui.ownerSearchQuery
                      ? '<button type="button" class="btn-link btn-link-sm mt-sm" data-action="clear-owner-search">Clear search</button>'
                      : ''
                  }
                </td>
              </tr>`
            : filtered
                .map(
                  (product) => `<tr>
                    <td>
                      <div class="row gap-sm">
                        ${renderSafeImage({ src: product.imageUrl, alt: product.name, className: 'product-thumb' })}
                        <span class="t-label-lg c-card nowrap">${escapeHtml(product.name)}</span>
                      </div>
                    </td>
                    <td class="nowrap"><span class="t-body-md c-muted">${escapeHtml(product.category)}</span></td>
                    <td class="nowrap"><span class="t-label-md c-card tabular">${formatCurrency(product.price)}</span></td>
                    <td class="nowrap">
                      ${
                        product.available
                          ? '<span class="badge badge-ready">Available</span>'
                          : '<span class="badge badge-rejected">Disabled</span>'
                      }
                    </td>
                    <td class="nowrap">
                      <div class="action-group">
                        <button type="button" class="btn btn-surface btn-sm" data-action="open-product-modal" data-id="${escapeHtml(product.id)}">Edit</button>
                        ${
                          product.available
                            ? `<button type="button" class="btn btn-danger-soft btn-sm" data-action="toggle-product" data-id="${escapeHtml(product.id)}">Disable</button>`
                            : `<button type="button" class="btn btn-success-soft btn-sm" data-action="toggle-product" data-id="${escapeHtml(product.id)}">Enable</button>`
                        }
                      </div>
                    </td>
                  </tr>`,
                )
                .join('')
        }
      </tbody>
    </table>
  </div>`;
}

export function renderOwnerProductsPage() {
  const inner = `<main class="owner-main">
    <div class="page-head-row">
      <div class="stack-xs">
        <h1 class="t-headline-lg c-surface">Product Management</h1>
        <p class="t-body-md c-muted">Manage menu dishes, pricing, photography, and live availability.</p>
      </div>
      <button type="button" class="btn btn-primary btn-md-tall self-start self-sm-auto" data-action="open-product-modal" data-id="">
        ${renderIcon('add', 'icon-18')}
        <span>Add Product</span>
      </button>
    </div>
    <div id="owner-table-slot">${renderOwnerProductsTable()}</div>
  </main>`;

  return renderOwnerLayout('products', inner);
}

/* ==========================================================================
   Owner Category Management
   ========================================================================== */

export function renderOwnerCategoriesTable() {
  const q = store.ui.ownerSearchQuery.trim().toLowerCase();
  const filtered = q
    ? store.state.categories.filter(
        (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
      )
    : store.state.categories;

  return `<div class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Category Name</th>
          <th scope="col" class="th-wrap">Description</th>
          <th scope="col">Active Status</th>
          <th scope="col" class="text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${
          filtered.length === 0
            ? `<tr>
                <td colspan="4" class="td-empty">
                  <p class="t-body-md c-muted">No categories match your search.</p>
                  ${
                    store.ui.ownerSearchQuery
                      ? '<button type="button" class="btn-link btn-link-sm mt-sm" data-action="clear-owner-search">Clear search</button>'
                      : ''
                  }
                </td>
              </tr>`
            : filtered
                .map(
                  (cat) => `<tr>
                    <td class="nowrap"><span class="t-label-lg c-card">${escapeHtml(cat.name)}</span></td>
                    <td><span class="t-body-md c-muted">${escapeHtml(cat.description)}</span></td>
                    <td class="nowrap">
                      ${
                        cat.active
                          ? '<span class="badge badge-ready">Active</span>'
                          : '<span class="badge badge-completed">Inactive</span>'
                      }
                    </td>
                    <td class="nowrap">
                      <div class="action-group">
                        <button type="button" class="btn btn-surface btn-sm" data-action="open-category-modal" data-id="${escapeHtml(cat.id)}">Edit</button>
                        ${
                          cat.active
                            ? `<button type="button" class="btn btn-danger-soft btn-sm" data-action="toggle-category" data-id="${escapeHtml(cat.id)}">Deactivate</button>`
                            : `<button type="button" class="btn btn-success-soft btn-sm" data-action="toggle-category" data-id="${escapeHtml(cat.id)}">Activate</button>`
                        }
                      </div>
                    </td>
                  </tr>`,
                )
                .join('')
        }
      </tbody>
    </table>
  </div>`;
}

export function renderOwnerCategoriesPage() {
  const inner = `<main class="owner-main">
    <div class="page-head-row">
      <div class="stack-xs">
        <h1 class="t-headline-lg c-surface">Category Management</h1>
        <p class="t-body-md c-muted">Organize menu sections and toggle category visibility for customers.</p>
      </div>
      <button type="button" class="btn btn-primary btn-md-tall self-start self-sm-auto" data-action="open-category-modal" data-id="">
        ${renderIcon('add', 'icon-18')}
        <span>Add Category</span>
      </button>
    </div>
    <div id="owner-table-slot">${renderOwnerCategoriesTable()}</div>
  </main>`;

  return renderOwnerLayout('categories', inner);
}

/* ==========================================================================
   Owner Kitchen Staff Management
   ========================================================================== */

export function renderOwnerStaffTable() {
  const q = store.ui.ownerSearchQuery.trim().toLowerCase();
  const filtered = store.state.users.filter((u) => {
    if (u.role !== UserRole.KITCHEN) return false;
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return `<div class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th scope="col">Staff Name</th>
          <th scope="col">Email</th>
          <th scope="col">Account Status</th>
          <th scope="col" class="text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        ${
          filtered.length === 0
            ? `<tr>
                <td colspan="4" class="td-empty">
                  <p class="t-body-md c-muted">No kitchen staff members match your search.</p>
                  ${
                    store.ui.ownerSearchQuery
                      ? '<button type="button" class="btn-link btn-link-sm mt-sm" data-action="clear-owner-search">Clear search</button>'
                      : ''
                  }
                </td>
              </tr>`
            : filtered
                .map(
                  (member) => `<tr>
                    <td class="nowrap"><span class="t-label-lg c-card">${escapeHtml(member.name)}</span></td>
                    <td class="nowrap"><span class="t-body-md c-muted">${escapeHtml(member.email)}</span></td>
                    <td class="nowrap">
                      ${
                        member.enabled
                          ? '<span class="badge badge-ready">Enabled</span>'
                          : '<span class="badge badge-completed">Disabled</span>'
                      }
                    </td>
                    <td class="text-right nowrap">
                      ${
                        member.enabled
                          ? `<button type="button" class="btn btn-danger-soft btn-sm" data-action="toggle-staff" data-id="${escapeHtml(member.id)}">Disable</button>`
                          : `<button type="button" class="btn btn-success-soft btn-sm" data-action="toggle-staff" data-id="${escapeHtml(member.id)}">Enable</button>`
                      }
                    </td>
                  </tr>`,
                )
                .join('')
        }
      </tbody>
    </table>
  </div>`;
}

export function renderOwnerStaffPage() {
  const inner = `<main class="owner-main">
    <div class="page-head-row">
      <div class="stack-xs">
        <h1 class="t-headline-lg c-surface">Kitchen Staff Management</h1>
        <p class="t-body-md c-muted">Provision kitchen display accounts and manage shift access.</p>
      </div>
      <button type="button" class="btn btn-primary btn-md-tall self-start self-sm-auto" data-action="open-staff-modal">
        ${renderIcon('person_add', 'icon-18')}
        <span>Create Kitchen Staff</span>
      </button>
    </div>
    <div id="owner-table-slot">${renderOwnerStaffTable()}</div>
  </main>`;

  return renderOwnerLayout('staff', inner);
}

/* ==========================================================================
   Owner Settings
   ========================================================================== */

export function renderOwnerSettingsPage() {
  const s = store.state.settings;
  const inner = `<main class="owner-main owner-main-narrow">
    <div class="stack-xs">
      <h1 class="t-headline-lg c-surface">Restaurant Settings</h1>
      <p class="t-body-md c-muted">Configure storefront details, delivery fees, tax rate, and active checkout promotions.</p>
    </div>

    <form class="stack-lg" data-form="settings-form">
      <section class="card settings-card stack-md">
        <h2 class="t-headline-sm c-card">Restaurant Profile</h2>
        <div class="form-grid-2">
          <label class="field">
            <span class="field-label">Restaurant name</span>
            <input type="text" name="restaurantName" class="input" value="${escapeHtml(s.restaurantName)}" required />
          </label>
          <label class="field">
            <span class="field-label">Support phone</span>
            <input type="tel" name="supportPhone" class="input" value="${escapeHtml(s.supportPhone)}" />
          </label>
        </div>
        <label class="field">
          <span class="field-label">Footer tagline</span>
          <input type="text" name="tagline" class="input" value="${escapeHtml(s.tagline)}" />
        </label>
        <label class="field">
          <span class="field-label">Kitchen address</span>
          <input type="text" name="address" class="input" value="${escapeHtml(s.address)}" />
        </label>
      </section>

      <section class="card settings-card stack-md">
        <h2 class="t-headline-sm c-card">Ordering &amp; Pricing</h2>
        <div class="form-grid-3">
          <label class="field">
            <span class="field-label">Delivery fee ($)</span>
            <input type="number" name="deliveryFee" step="0.01" min="0" class="input tabular" value="${Number(s.deliveryFee).toFixed(2)}" />
          </label>
          <label class="field">
            <span class="field-label">Tax rate (%)</span>
            <input type="number" name="taxRatePercent" step="0.5" min="0" max="30" class="input tabular" value="${escapeHtml(String(s.taxRatePercent))}" />
          </label>
          <label class="field">
            <span class="field-label">Estimated delivery</span>
            <input type="text" name="defaultEtaMinutes" class="input" value="${escapeHtml(s.defaultEtaMinutes)}" />
          </label>
        </div>
        <div class="form-grid-2">
          <label class="field">
            <span class="field-label">Active promo code</span>
            <input type="text" name="promoCode" class="input input-mono" value="${escapeHtml(s.promoCode)}" />
          </label>
          <label class="field">
            <span class="field-label">Promo discount (%)</span>
            <input type="number" name="promoDiscountPercent" step="1" min="0" max="75" class="input tabular" value="${escapeHtml(String(s.promoDiscountPercent))}" />
          </label>
        </div>
        <label class="checkbox-label pt-xs">
          <input type="checkbox" name="acceptingOrders" ${s.acceptingOrders ? 'checked' : ''} />
          <span class="t-body-md c-surface">Accept new customer orders at checkout</span>
        </label>
        <div class="row-end pt-sm">
          <button type="submit" class="btn btn-primary btn-md-tall">Save Settings</button>
        </div>
      </section>
    </form>

    <section class="card reset-card">
      <div>
        <h2 class="t-headline-sm c-card">Reset Local Data</h2>
        <p class="t-body-sm c-muted">Restore the default FoodHub menu, categories, orders, and staff accounts saved in this browser.</p>
      </div>
      ${
        store.ui.confirmReset
          ? `<div class="row gap-sm shrink-0">
              <button type="button" class="btn btn-surface btn-md-compact" data-action="cancel-reset-data">Cancel</button>
              <button type="button" class="btn btn-danger btn-md-compact" data-action="confirm-reset-data">Confirm Reset</button>
            </div>`
          : `<button type="button" class="btn btn-danger-soft btn-md-compact self-start self-sm-center" data-action="ask-reset-data">Reset Demo Data</button>`
      }
    </section>
  </main>`;

  return renderOwnerLayout('settings', inner);
}
