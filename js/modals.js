import { renderIcon, renderOrderStatusBadge, renderSafeImage } from './components.js';
import { DEMO_PASSCODE, OrderStatus } from './data.js';

import { store } from './store.js';
import { escapeHtml, formatCurrency } from './utils.js';

function wrapModal({ titleId, large = false, backdropAction = 'close-modal-backdrop', content }) {
  return `<div class="modal-backdrop" role="presentation" data-action="${backdropAction}">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="${escapeHtml(titleId)}"
      class="modal-panel${large ? ' modal-panel-lg' : ''}"
    >${content}</div>
  </div>`;
}

function closeBtn(action = 'close-modal') {
  return `<button type="button" class="icon-btn-close" aria-label="Close dialog" data-action="${action}">
    ${renderIcon('close', 'icon-20')}
  </button>`;
}

export function renderActiveModal() {
  const modal = store.ui.modal;
  if (!modal) return '';

  switch (modal.type) {
    case 'forgot': {
  const step = modal.payload?.step || 'email';
  const email = modal.payload?.email || '';

  let body = '';

  if (step === 'email') {
    body = `
      <p class="t-body-sm c-muted">
        Enter your registered email address. We'll send you a password reset OTP.
      </p>

      <label class="field">
        <span class="field-label">Email address</span>
        <input
          type="email"
          id="forgot-email"
          class="input"
          placeholder="you@example.com"
          value="${escapeHtml(email)}"
          required
        />
      </label>

      <button
        type="button"
        class="btn btn-primary btn-md btn-block"
        data-action="forgot-send-otp"
      >
        Send OTP
      </button>
    `;
  } else if (step === 'otp') {
    body = `
      <p class="t-body-sm c-muted">
        Enter the six-digit OTP sent to ${escapeHtml(email)}.
      </p>

      <label class="field">
        <span class="field-label">Verification OTP</span>
        <input
          type="text"
          id="forgot-otp"
          class="input"
          maxlength="6"
          inputmode="numeric"
          placeholder="Enter 6-digit OTP"
          required
        />
      </label>

      <button
        type="button"
        class="btn btn-primary btn-md btn-block"
        data-action="forgot-verify-otp"
      >
        Verify OTP
      </button>
    `;
  } else if (step === 'reset') {
    body = `
      <p class="t-body-sm c-muted">
        Create a new password for ${escapeHtml(email)}.
      </p>

      <label class="field">
        <span class="field-label">New password</span>
        <input
          type="password"
          id="forgot-new-password"
          class="input"
          minlength="8"
          placeholder="Enter new password"
          required
        />
      </label>

      <label class="field">
        <span class="field-label">Confirm password</span>
        <input
          type="password"
          id="forgot-confirm-password"
          class="input"
          minlength="8"
          placeholder="Confirm new password"
          required
        />
      </label>

      <button
        type="button"
        class="btn btn-primary btn-md btn-block"
        data-action="forgot-reset-password"
      >
        Reset Password
      </button>
    `;
  }

  return wrapModal({
    titleId: 'forgot-modal-title',
    content: `
      <header class="modal-header">
        <div>
          <h2 id="forgot-modal-title" class="t-headline-sm c-card">
            Reset Your Password
          </h2>
          <p class="t-body-sm c-muted">
            FoodHub Account Recovery
          </p>
        </div>
        ${closeBtn()}
      </header>

      <div class="modal-body stack-md">
        <p
          id="modal-error-slot"
          role="alert"
          class="t-body-sm c-error hidden"
        ></p>

        ${body}
      </div>

      <footer class="modal-footer">
        <button
          type="button"
          class="btn btn-card btn-md"
          data-action="close-modal"
        >
          Cancel
        </button>
      </footer>
    `,
  });
}

    case 'order-confirmed': {
      const order = modal.payload && modal.payload.order;
      if (!order) return '';
      return wrapModal({
        titleId: 'confirmed-title',
        backdropAction: 'close-order-confirmed-backdrop',
        content: `<div class="modal-confirm-body">
            <span class="modal-confirm-icon">${renderIcon('check_circle', 'icon-32')}</span>
            <div class="stack-xs">
              <span class="t-mono c-primary tabular">${escapeHtml(order.orderNumber)}</span>
              <h2 id="confirmed-title" class="t-headline-md c-card">Order Placed!</h2>
              <p class="t-body-md c-muted pretty">
                Your order has been sent to FoodHub Kitchen. Estimated delivery in ${escapeHtml(store.state.settings.defaultEtaMinutes)}.
              </p>
            </div>
            <div class="w-full stack-sm pt-sm">
              <button type="button" class="btn btn-primary btn-lg btn-block" data-action="close-order-confirmed" data-to="/orders">
                <span>Track Order Live</span>
                ${renderIcon('arrow_forward', 'icon-18')}
              </button>
              <button type="button" class="btn btn-surface btn-md-tall btn-block" data-action="close-order-confirmed" data-to="/menu">
                Continue Browsing
              </button>
            </div>
          </div>`,
      });
    }

    case 'customer-order-detail': {
      const order = store.state.orders.find((o) => o.id === modal.payload);
      if (!order) return '';
      const targetId = order.status === OrderStatus.REJECTED ? 'rejected-panel' : 'tracking-panel';
      return wrapModal({
        titleId: 'order-detail-title',
        large: true,
        content: `<header class="modal-header">
            <div class="stack-xs">
              <div class="row row-wrap gap-sm">
                <h2 id="order-detail-title" class="t-headline-sm c-card">Order ${escapeHtml(order.orderNumber)}</h2>
                ${renderOrderStatusBadge(order.status)}
              </div>
              <p class="t-body-sm c-muted">
                Placed ${escapeHtml(order.placedDateLabel)} at ${escapeHtml(order.placedTimeLabel)} &bull; Paid via ${escapeHtml(order.paymentMethod)}
              </p>
            </div>
            ${closeBtn()}
          </header>
          <div class="modal-body">
            ${
              order.status === OrderStatus.REJECTED && order.rejectionReason
                ? `<div class="alert alert-error"><span><strong>Rejection reason:</strong> ${escapeHtml(order.rejectionReason)}</span></div>`
                : ''
            }
            <div>
              <h3 class="t-label-md c-muted mb-sm">Items</h3>
              <ul class="detail-list">
                ${order.items
                  .map(
                    (item) => `<li class="t-body-md">
                      <span class="c-card">${item.quantity} &times; ${escapeHtml(item.name)}</span>
                      <span class="t-label-md c-card tabular">${formatCurrency(item.price * item.quantity)}</span>
                    </li>`,
                  )
                  .join('')}
              </ul>
            </div>
            <div class="stack-xs t-body-sm">
              <div class="row-between c-muted">
                <span>Subtotal</span>
                <span class="tabular">${formatCurrency(order.subtotal)}</span>
              </div>
              ${
                order.discount > 0
                  ? `<div class="row-between c-ready">
                      <span>Promo (${escapeHtml(order.promoCode || '')})</span>
                      <span class="tabular">-${formatCurrency(order.discount)}</span>
                    </div>`
                  : ''
              }
              ${
                order.deliveryFee > 0
                  ? `<div class="row-between c-muted">
                      <span>Delivery fee</span>
                      <span class="tabular">${formatCurrency(order.deliveryFee)}</span>
                    </div>`
                  : ''
              }
              ${
                order.tax > 0
                  ? `<div class="row-between c-muted">
                      <span>Taxes</span>
                      <span class="tabular">${formatCurrency(order.tax)}</span>
                    </div>`
                  : ''
              }
              <div class="row-between detail-total-row t-label-lg c-card">
                <span>Total</span>
                <span class="c-primary tabular">${formatCurrency(order.total)}</span>
              </div>
            </div>
            <div class="address-box">
              <p class="t-label-md c-card mb-xs">Delivery Address</p>
              <p class="c-muted">${escapeHtml(order.address.recipientName)} (${escapeHtml(order.address.phone)})</p>
              <p class="c-muted">${escapeHtml(order.address.street)}, ${escapeHtml(order.address.city)}, ${escapeHtml(order.address.state)} ${escapeHtml(order.address.pin)}</p>
              ${order.address.instructions ? `<p class="c-muted mt-xs">Note: ${escapeHtml(order.address.instructions)}</p>` : ''}
            </div>
          </div>
          <footer class="modal-footer">
            <button type="button" class="btn btn-primary btn-md" data-action="close-customer-order-detail" data-target-id="${targetId}">Close</button>
          </footer>`,
      });
    }

    case 'owner-view-order': {
      const order = store.state.orders.find((o) => o.id === modal.payload);
      if (!order) return '';
      return wrapModal({
        titleId: 'owner-view-order-title',
        large: true,
        content: `<header class="modal-header">
            <div class="stack-xs">
              <div class="row row-wrap gap-sm">
                <h2 id="owner-view-order-title" class="t-headline-sm c-card">Order ${escapeHtml(order.orderNumber)}</h2>
                ${renderOrderStatusBadge(order.status)}
              </div>
              <p class="t-body-sm c-muted">
                ${escapeHtml(order.customerName)} &bull; ${escapeHtml(order.placedFullLabel)} &bull; ${escapeHtml(order.paymentMethod)}
              </p>
            </div>
            ${closeBtn()}
          </header>
          <div class="modal-body">
            ${
              order.rejectionReason
                ? `<div class="alert alert-error"><span><strong>Rejection reason:</strong> ${escapeHtml(order.rejectionReason)}</span></div>`
                : ''
            }
            <div>
              <h3 class="t-label-md c-muted mb-sm">Ordered Items</h3>
              <ul class="detail-list">
                ${order.items
                  .map(
                    (item) => `<li class="t-body-md">
                      <span class="c-card">${item.quantity} &times; ${escapeHtml(item.name)}</span>
                      <span class="t-label-md c-card tabular">${formatCurrency(item.price * item.quantity)}</span>
                    </li>`,
                  )
                  .join('')}
              </ul>
            </div>
            <div class="stack-xs t-body-sm">
              <div class="row-between c-muted">
                <span>Subtotal</span>
                <span class="tabular">${formatCurrency(order.subtotal)}</span>
              </div>
              ${
                order.discount > 0
                  ? `<div class="row-between c-ready">
                      <span>Promo (${escapeHtml(order.promoCode || '')})</span>
                      <span class="tabular">-${formatCurrency(order.discount)}</span>
                    </div>`
                  : ''
              }
              <div class="row-between c-muted">
                <span>Delivery fee</span>
                <span class="tabular">${formatCurrency(order.deliveryFee)}</span>
              </div>
              <div class="row-between c-muted">
                <span>Taxes</span>
                <span class="tabular">${formatCurrency(order.tax)}</span>
              </div>
              <div class="row-between detail-total-row t-label-lg c-card">
                <span>Total</span>
                <span class="c-primary tabular">${formatCurrency(order.total)}</span>
              </div>
            </div>
            <div class="address-box">
              <p class="t-label-md c-card mb-xs">Delivery Details</p>
              <p class="c-muted">${escapeHtml(order.address.recipientName)} &bull; ${escapeHtml(order.address.phone)}</p>
              <p class="c-muted">${escapeHtml(order.address.street)}, ${escapeHtml(order.address.city)}, ${escapeHtml(order.address.state)} ${escapeHtml(order.address.pin)}</p>
              ${order.address.instructions ? `<p class="c-muted mt-xs">Instructions: ${escapeHtml(order.address.instructions)}</p>` : ''}
            </div>
          </div>
          <footer class="modal-footer">
            ${
              order.status === OrderStatus.PLACED
                ? `<button type="button" class="btn btn-danger btn-md-compact" data-action="open-reject-modal" data-id="${escapeHtml(order.id)}">Reject</button>
                   <button type="button" class="btn btn-primary btn-md-compact" data-action="accept-order" data-id="${escapeHtml(order.id)}" data-close-after="1">Accept Order</button>`
                : ''
            }
            ${
              order.status === OrderStatus.READY
                ? `<button type="button" class="btn btn-success btn-md-compact" data-action="complete-order" data-id="${escapeHtml(order.id)}" data-close-after="1">Complete Order</button>`
                : ''
            }
            <button type="button" class="btn btn-card btn-md-compact" data-action="close-modal">Close</button>
          </footer>`,
      });
    }

    case 'owner-reject-order': {
      const order = store.state.orders.find((o) => o.id === modal.payload);
      if (!order) return '';
      return wrapModal({
        titleId: 'reject-modal-title',
        large: true,
        content: `<header class="modal-header">
            <div>
              <h2 id="reject-modal-title" class="t-headline-sm c-card">Reject Order ${escapeHtml(order.orderNumber)}</h2>
              <p class="t-body-sm c-muted">Enter a clear reason for the customer before confirming rejection.</p>
            </div>
            ${closeBtn()}
          </header>
          <div class="modal-body">
            <label class="field">
              <span class="field-label">Rejection reason</span>
              <textarea
                id="reject-reason-input"
                rows="3"
                class="textarea"
                placeholder="e.g., Item out of stock for lunch service or delivery radius unavailable"
              ></textarea>
            </label>
            <p id="modal-error-slot" role="alert" class="t-body-sm c-error${store.ui.modalError ? '' : ' hidden'}">${escapeHtml(store.ui.modalError)}</p>
          </div>
          <footer class="modal-footer">
            <button type="button" class="btn btn-card btn-md" data-action="close-modal">Cancel</button>
            <button type="button" class="btn btn-danger btn-md" data-action="confirm-reject-order" data-id="${escapeHtml(order.id)}">Confirm Rejection</button>
          </footer>`,
      });
    }

case 'owner-product': {
  const product = modal.payload
    ? store.state.products.find(
        (p) => String(p.id) === String(modal.payload)
      )
    : null;

  const categories = store.state.categories.filter(
    (cat) => cat.active
  );

  const selectedCatId = product
    ? String(product.categoryId || '')
    : String(categories[0]?.id || '');

  const isAvail = product
    ? product.available
    : true;

  const currentImage = product?.imageUrl || '';

  return wrapModal({
    titleId: 'product-modal-title',
    large: true,
    content: `<form
        data-form="product-form"
        data-id="${escapeHtml(product ? product.id : '')}"
        novalidate
      >
        <header class="modal-header">
          <div>
            <h2 id="product-modal-title" class="t-headline-sm c-card">
              ${product ? 'Edit Product' : 'Add Product'}
            </h2>
            <p class="t-body-sm c-muted">
              Configure dish details, category, pricing, and availability.
            </p>
          </div>
          ${closeBtn()}
        </header>

        <div class="modal-body">
          <p
            id="modal-error-slot"
            role="alert"
            class="t-body-sm c-error${store.ui.modalError ? '' : ' hidden'}"
          >${escapeHtml(store.ui.modalError)}</p>

          <label class="field">
            <span class="field-label">Product name</span>
            <input
              type="text"
              name="name"
              class="input"
              value="${escapeHtml(product ? product.name : '')}"
              placeholder="Hyderabadi Dum Biryani"
              required
            />
          </label>

          <label class="field">
            <span class="field-label">Description</span>
            <textarea
              name="description"
              rows="2"
              class="textarea"
              placeholder="Aromatic basmati rice slow-cooked with saffron and spices"
              required
            >${escapeHtml(product ? product.description : '')}</textarea>
          </label>

          <div class="form-grid-2-fixed">
            <label class="field">
              <span class="field-label">Price</span>
              <input
                type="number"
                name="price"
                step="0.01"
                min="0.01"
                class="input tabular"
                value="${product ? Number(product.price).toFixed(2) : ''}"
                placeholder="249.00"
                required
              />
            </label>

            <label class="field">
              <span class="field-label">Category</span>
              <select
                name="categoryId"
                class="select"
                required
              >
                ${categories.map(
                  (cat) => `
                    <option
                      value="${escapeHtml(cat.id)}"
                      ${String(cat.id) === selectedCatId ? 'selected' : ''}
                    >
                      ${escapeHtml(cat.name)}
                    </option>
                  `
                ).join('')}
              </select>
            </label>
          </div>

          <div class="stack-sm">
            <label class="field">
              <span class="field-label">Product Image</span>
              <input
                type="file"
                name="imageFile"
                class="input"
                accept="image/jpeg,image/png,image/webp"
              />
              <span class="t-body-sm c-muted">
                JPG, PNG or WEBP. Maximum size: 5 MB.
                ${product ? 'Select a new image only if you want to replace the current one.' : 'Choose an image for this product.'}
              </span>
            </label>

            ${
              currentImage
                ? `
                  <div class="stack-xs">
                    <span class="field-label">Current product image</span>
                    ${renderSafeImage({
                      src: currentImage,
                      alt: product.name,
                      className: 'product-thumb',
                    })}
                  </div>
                `
                : ''
            }
          </div>

          <label class="checkbox-label">
            <input
              type="checkbox"
              name="available"
              ${isAvail ? 'checked' : ''}
            />
            <span class="t-body-md c-surface">
              Available for customer ordering
            </span>
          </label>
        </div>

        <footer class="modal-footer">
          <button
            type="button"
            class="btn btn-card btn-md"
            data-action="close-modal"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="btn btn-primary btn-md"
          >
            ${product ? 'Update Product' : 'Add Product'}
          </button>
        </footer>
      </form>`,
  });
}

    // case 'owner-product': {
    //   const product = modal.payload ? store.state.products.find((p) => p.id === modal.payload) : null;
    //   const defaultCat = (store.state.categories[0] && store.state.categories[0].name) || 'Biryani';
    //   const selectedUrl = product ? product.imageUrl : DISH_IMAGE_PRESETS[0].url;
    //   const selectedCat = product ? product.category : defaultCat;
    //   const isAvail = product ? product.available : true;

    //   return wrapModal({
    //     titleId: 'product-modal-title',
    //     large: true,
    //     content: `<form data-form="product-form" data-id="${escapeHtml(product ? product.id : '')}" novalidate>
    //       <header class="modal-header">
    //         <div>
    //           <h2 id="product-modal-title" class="t-headline-sm c-card">${product ? 'Edit Product' : 'Add Product'}</h2>
    //           <p class="t-body-sm c-muted">Configure dish details, category, pricing, and availability.</p>
    //         </div>
    //         ${closeBtn()}
    //       </header>
    //       <div class="modal-body">
    //         <p id="modal-error-slot" role="alert" class="t-body-sm c-error${store.ui.modalError ? '' : ' hidden'}">${escapeHtml(store.ui.modalError)}</p>
    //         <label class="field">
    //           <span class="field-label">Product name</span>
    //           <input type="text" name="name" class="input" value="${escapeHtml(product ? product.name : '')}" placeholder="Hyderabadi Dum Biryani" required />
    //         </label>
    //         <label class="field">
    //           <span class="field-label">Description</span>
    //           <textarea name="description" rows="2" class="textarea" placeholder="Aromatic basmati rice slow-cooked with saffron and spices" required>${escapeHtml(product ? product.description : '')}</textarea>
    //         </label>
    //         <div class="form-grid-2-fixed">
    //           <label class="field">
    //             <span class="field-label">Price ($)</span>
    //             <input type="number" name="price" step="0.01" min="0.01" class="input tabular" value="${product ? Number(product.price).toFixed(2) : ''}" placeholder="15.99" required />
    //           </label>
    //           <label class="field">
    //             <span class="field-label">Category</span>
    //             <select name="category" class="select">
    //               ${store.state.categories
    //                 .map(
    //                   (cat) => `<option value="${escapeHtml(cat.name)}" ${cat.name === selectedCat ? 'selected' : ''}>${escapeHtml(cat.name)}</option>`,
    //                 )
    //                 .join('')}
    //             </select>
    //           </label>
    //         </div>
    //         <div class="stack-xs">
    //           <label class="field">
    //             <span class="field-label">Image URL</span>
    //             <input id="product-image-url-input" type="url" name="imageUrl" class="input" value="${escapeHtml(selectedUrl)}" placeholder="https://example.com/dish.jpg" />
    //           </label>
    //           <div class="preset-row">
    //             <span class="t-body-sm c-muted">Presets:</span>
    //             ${DISH_IMAGE_PRESETS.map(
    //               (preset) => `<button
    //                 type="button"
    //                 class="preset-btn${selectedUrl === preset.url ? ' is-active' : ''}"
    //                 title="${escapeHtml(preset.label)}"
    //                 data-action="select-image-preset"
    //                 data-url="${escapeHtml(preset.url)}"
    //               >
    //                 ${renderSafeImage({ src: preset.url, alt: preset.label, className: 'preset-img' })}
    //               </button>`,
    //             ).join('')}
    //           </div>
    //         </div>
    //         <label class="checkbox-label">
    //           <input type="checkbox" name="available" ${isAvail ? 'checked' : ''} />
    //           <span class="t-body-md c-surface">Available for customer ordering</span>
    //         </label>
    //       </div>
    //       <footer class="modal-footer">
    //         <button type="button" class="btn btn-card btn-md" data-action="close-modal">Cancel</button>
    //         <button type="submit" class="btn btn-primary btn-md">Save</button>
    //       </footer>
    //     </form>`,
    //   });
    // }

    case 'owner-category': {
      const cat = modal.payload ? store.state.categories.find((c) => c.id === modal.payload) : null;
      return wrapModal({
        titleId: 'cat-modal-title',
        content: `<form data-form="category-form" data-id="${escapeHtml(cat ? cat.id : '')}" novalidate>
          <header class="modal-header">
            <div>
              <h2 id="cat-modal-title" class="t-headline-sm c-card">${cat ? 'Edit Category' : 'Add Category'}</h2>
              <p class="t-body-sm c-muted">Create or update a menu category.</p>
            </div>
            ${closeBtn()}
          </header>
          <div class="modal-body">
            <p id="modal-error-slot" role="alert" class="t-body-sm c-error${store.ui.modalError ? '' : ' hidden'}">${escapeHtml(store.ui.modalError)}</p>
            <label class="field">
              <span class="field-label">Category name</span>
              <input type="text" name="name" class="input" value="${escapeHtml(cat ? cat.name : '')}" placeholder="e.g., Tandoori Starters" required />
            </label>
            <label class="field">
              <span class="field-label">Description</span>
              <textarea name="description" rows="3" class="textarea" placeholder="Short description of dishes in this category" required>${escapeHtml(cat ? cat.description : '')}</textarea>
            </label>
          </div>
          <footer class="modal-footer">
            <button type="button" class="btn btn-card btn-md" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-primary btn-md">Save Category</button>
          </footer>
        </form>`,
      });
    }

    case 'owner-staff':
      return wrapModal({
        titleId: 'staff-modal-title',
        content: `<form data-form="staff-form" novalidate>
          <header class="modal-header">
            <div>
              <h2 id="staff-modal-title" class="t-headline-sm c-card">Create Kitchen Staff</h2>
              <p class="t-body-sm c-muted">Provision a private kitchen display login for your team.</p>
            </div>
            ${closeBtn()}
          </header>
          <div class="modal-body">
            <p id="modal-error-slot" role="alert" class="t-body-sm c-error${store.ui.modalError ? '' : ' hidden'}">${escapeHtml(store.ui.modalError)}</p>
            <label class="field">
              <span class="field-label">Staff full name</span>
              <input type="text" name="name" class="input" placeholder="e.g., Chef Suresh Patel" required />
            </label>
            <label class="field">
              <span class="field-label">Kitchen email</span>
              <input type="email" name="email" class="input" placeholder="suresh.kitchen@foodhub.in" required />
            </label>
            <label class="field">
              <span class="field-label">Temporary password</span>
              <input type="password" name="password" class="input" placeholder="Set initial password" required />
            </label>
          </div>
          <footer class="modal-footer">
            <button type="button" class="btn btn-card btn-md" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-primary btn-md">Create Account</button>
          </footer>
        </form>`,
      });

    default:
      return '';
  }
}
