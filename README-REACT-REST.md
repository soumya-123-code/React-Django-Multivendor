# Nest Multivendor — React + Django REST replica

This workspace keeps the original Django project as the **single backend and database**, then exposes the same models, permissions, and workflows through Django REST Framework. Three React apps consume that API:

| App | Folder | Dev URL | Role |
|---|---|---|---|
| Customer storefront | `react-storefront` | http://localhost:5173 | Customers |
| Vendor / supplier panel | `react-vendor` | http://localhost:5174 | Approved vendors |
| Admin panel | `react-admin` | http://localhost:5175 | Staff / superuser |

Django remains the source of truth for products, orders, carts, payments, vendor admission, and admin CRUD. No duplicate tables were added.

## 1. Backend (existing Django project)

```bash
cd Nest_Python_v3.1_Unzip-First/nest_main_file
pip install -r requirements.txt
pip install djangorestframework djangorestframework-simplejwt django-cors-headers
python manage.py migrate
python manage.py runserver 8000
```

API root: `http://127.0.0.1:8000/api/`

Important endpoints:

- `GET /api/bootstrap/` — site settings, categories, pages, ads, cart count
- `GET /api/home/` — homepage data
- `GET /api/products/` — shop / search / category filters
- `GET /api/products/<slug>/` — product detail
- `POST /api/cart/` — add to cart (`X-Cart-Id` for guests)
- `POST /api/auth/login/` and `POST /api/auth/register/`
- `GET/POST /api/vendor/...` — vendor dashboard (JWT + vendor admission)
- `GET /api/admin/dashboard/` + `/api/admin/<resource>/` — staff CRUD

JWT access tokens are issued on login. Guest carts use the `X-Cart-Id` header.

## 2. React apps

Use three terminals:

```bash
cd react-storefront && npm install && npm run dev
cd react-vendor && npm install && npm run dev
cd react-admin && npm run install && npm run dev
```

The Vite proxies forward `/api`, `/static`, and `/media` to Django so Nest CSS, images, and media keep working.

## 3. Roles

- **Customer:** register/login on the storefront. Cart, checkout, orders, downloads, reviews.
- **Vendor:** register on the vendor app. Access is blocked until `Profile.admission` is true (same as the original Django vendor panel).
- **Admin:** staff users from Django (`is_staff` / `is_superuser`). Manage all original models.

## 4. UI replica

The storefront loads the original Nest `main.css` and markup classes (header, category rail, product cards, cart, account). The vendor app uses the original supplier dashboard CSS. The admin app uses AdminLTE, matching the existing Django AdminLTE theme.

Original Django template pages remain available on port 8000 while you migrate traffic to the React apps.
