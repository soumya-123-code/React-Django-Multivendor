# Replica audit — Django vs React + REST

No `.fig` file is present in this workspace. UI matching uses the original Nest Django templates, `static/assets` CSS, supplier `assets-supplier` CSS, and AdminLTE.

## Customer storefront vs Django URLs

| Django route | React route | Data source |
|---|---|---|
| `/` | `/` | `/api/home/` + `/api/bootstrap/` |
| `/shop/` | `/shop` | `/api/products/` + `/api/categories/` |
| `/shop/super/<slug>` | `/shop/super/:slug` | `/api/products/?cat_type=super` |
| `/shop/main/<slug>` | `/shop/main/:slug` | `/api/products/?cat_type=main` |
| `/shop/sub/<slug>` | `/shop/sub/:slug` | `/api/products/?cat_type=sub` |
| `/category-list/` | `/categories` | `/api/categories/` |
| `/product-details/<slug>` | `/product/:slug` | `/api/products/<slug>/` |
| `/product-search/` | `/search` | `/api/products/?q=` |
| `/rating/` | product review form | `/api/products-rate/` |
| `/supplier-list/` | `/vendors` | `/api/vendors/` |
| `/vendor-details/<slug>` | `/vendor/:slug` | `/api/vendors/<slug>/` |
| `/cart/` | `/cart` | `/api/cart/` |
| `/payment/` | `/checkout` | `/api/checkout/*` |
| `/order/success/` | `/order/success` | checkout response |
| `/order/cancel/` | `/order/cancel` | `/api/account/orders/<id>/cancel/` |
| `/login/` `/register/` | `/login` `/register` | `/api/auth/*` |
| `/password-reset/` | `/password-reset` | `/api/auth/password-reset/` |
| `/dashboard/` | `/account` | `/api/account/orders/` |
| `/account_details/` | `/account/details` | `/api/auth/me/` |
| `/change-password/` | `/account/password` | `/api/auth/password/` |
| `/order-tracking/` | `/account/tracking` | `/api/account/tracking/` |
| `/download-list/` | `/account/downloads` | `/api/account/downloads/` |
| `/blog/` | `/blog` | `/api/blog/` |
| `/category/<slug>/` | `/blog/category/:slug` | `/api/blog/?category=` |
| `/detail/<slug>/` | `/blog/:slug` | `/api/blog/<slug>/` |
| `/contact/` | `/contact` | `/api/contact/` |
| `/pages/<slug>` | `/page/:slug` | `/api/pages/<slug>/` |
| `/letter/` | footer subscribe | `/api/newsletter/` |

## Vendor panel vs Django URLs

| Django | React | API |
|---|---|---|
| `/supplier-login/` | `/login` | `/api/vendor/login/` |
| `/supplier-register/` | `/register` | `/api/vendor/register/` |
| `/supplier-panel/` | `/` | `/api/vendor/dashboard/` |
| `/supplier-products-list/` | `/products` | `/api/vendor/products/` |
| `/supplier-add-product/` | `/products/new` | `POST /api/vendor/products/` |
| `/supplier-edit-product/<id>/` | `/products/:id` | `PUT /api/vendor/products/<id>/` |
| `/supplier-products/remeve-product/<id>/` | delete button | `DELETE /api/vendor/products/<id>/` |
| `/supplier-orders-list/` | `/orders` | `/api/vendor/orders/` |
| `/order-details/<id>/` | `/orders/:id` | `/api/vendor/orders/<id>/` |
| `/supplier-reviews/` | `/reviews` | `/api/vendor/reviews/` |
| `/payments/` `/request_payment/` | `/payments` | `/api/vendor/payments/` |
| `/settings/bank-info/` | `/bank` | `/api/vendor/bank/` |
| `/settings/social-links/` | `/social` | `/api/vendor/social/` |
| `/supplier-categories-ajax/` | product form | `/api/vendor/categories/` |

Admission (`Profile.admission`) is still required before vendor login succeeds.

## Admin vs Django admin

React admin CRUD resources map to `/api/admin/<resource>/` for every model registered in Django admin (users, profiles, products, orders, coupons, categories, blog, pages, settings, ads, payments, ratings). Dashboard uses `/api/admin/dashboard/`. Login uses `/api/auth/login/` and requires `is_staff`.

## Notes

- Original Django HTML remains on port 8000.
- Stripe webhooks and original payment callbacks remain on the Django site.
- Run the project with Django 3.2 (this template uses `ugettext_lazy`).
