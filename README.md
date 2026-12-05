# DealDost — Daraz Affiliate Marketing Website (MERN)

A full-stack website for promoting Daraz products. Visitors browse products and read reviews,
then click **Buy Now on Daraz**, which takes them to Daraz (the app on mobile, Daraz.pk on desktop)
through **your affiliate link**, so you earn commission. There is no cart or checkout on this site.

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt, Multer uploads
- **Frontend:** React 18 + Vite, React Router, Axios, react-icons, react-hot-toast
- **Currency:** PKR everywhere (`Rs. 37,999`)

---

## 1. Requirements

- Node.js 18 or newer — https://nodejs.org
- MongoDB — either install MongoDB Community locally, or create a free cluster on MongoDB Atlas
  (https://www.mongodb.com/atlas) and copy its connection string.

## 2. Setup (first time)

```bash
# 1) Install packages for backend and frontend
npm run install:all

# 2) Create the backend .env file
cd backend
cp .env.example .env        # on Windows: copy .env.example .env
# open backend/.env and set MONGO_URI, JWT_SECRET and your admin email/password

# 3) Fill the database with the admin account, 14 categories, 33 products, 8 slider banners and reviews
npm run seed
cd ..
```

## 3. Run in development

Open **two terminals**:

```bash
npm run dev:backend     # API on http://localhost:5000
npm run dev:frontend    # Website on http://localhost:5173
```

Open http://localhost:5173 in your browser.

**Admin login** (from `backend/.env`): `admin@dealdost.pk` / `Admin12345`
→ change these in `.env` before running `npm run seed`, and use a strong password.

Demo user accounts (password `Demo12345`): `ahmed@example.com`, `ayesha@example.com`, `bilal@example.com`

---

## 4. Adding your products (Admin Panel)

1. Log in as admin → click **Admin** in the navbar (or go to `/admin`).
2. **Categories** → add/edit categories with an image, emoji icon, description and display order.
3. **Add Product** → fill in:
   - title, category, brand
   - **sale price and original price in PKR** (the discount % is calculated automatically)
   - **Daraz affiliate link** (required): paste your link from the Daraz Affiliate Portal,
     for example `https://s.daraz.pk/s.XXXX`. Only daraz.pk links are accepted. Use **Test link** to check it.
   - images (paste Daraz image URLs or upload from your computer; first image is the main one)
   - short description, full description, highlights, specifications
   - Featured (shows in *Top Deals*), Active, In stock, Free delivery badge, SEO tags/meta
4. **Slider Banners** → manage the 6–8 home page slider images (1400 × 500 px recommended).
   A banner link can be a page on your site (`/category/mobiles-and-tablets`) or a Daraz affiliate URL.
5. **Dashboard** → see total Daraz clicks, product views, click-through rate and your most clicked products.
6. **Reviews / Users** → delete reviews, block users or make another user an admin.

> The seed data uses sample stock photos and Daraz *search* links as placeholders.
> Replace them with your real product images and affiliate links before going live.

### How the Buy Now button works
`Buy Now on Daraz` opens `/api/products/:id/go`. The server counts the click, then redirects
to the product's affiliate link. On phones with the Daraz app installed, Daraz links open in the app.
The raw affiliate link is never sent to the public product APIs.

---

## 5. Features

**Website**
- Sticky navbar with page links, category dropdown, live search suggestions, login/user menu, mobile menu
- Home slider with left/right buttons, dots and autoplay (6–8 banners, managed from admin)
- 14 categories on the home page (image, title, description, product count)
- Top Deals (featured) and **Just Arrivals** sections, with full product grids
- Product listing with category, price range (PKR) and rating filters, sorting and pagination
- Daraz-style product cards and product details page: image gallery, price + discount, highlights,
  delivery/return boxes, specifications, **Buy Now on Daraz**, wishlist, WhatsApp share,
  sticky mobile Buy Now bar, related products
- **Product reviews**: rating summary, star distribution, write a review (logged-in users, one per product), delete own review
- Signup/Login with **strong password rules** (8+ characters, uppercase, lowercase, number), checked on
  both frontend and backend, with a live strength meter and checklist
- My Account: edit profile, change password, wishlist
- About, How It Works, FAQ, Privacy, Terms, Affiliate Disclosure, Contact and 404 pages
- Full footer: newsletter, quick links, categories, customer care, contact, social links, disclosure
- SEO: per-page titles and meta descriptions, Open Graph tags, Product JSON-LD (price in PKR, ratings), robots.txt
- Fully responsive (mobile, tablet, desktop)

**Backend / security**
- JWT authentication, bcrypt password hashing (12 rounds), role-based admin routes
- Rate limiting on auth routes, Helmet security headers, CORS restricted to your frontend
- Input validation, unique slugs for SEO-friendly URLs, image upload validation (type + 3 MB limit)
- Click and view tracking for affiliate analytics

---

## 6. API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Public |
| GET/PUT | `/api/auth/me` · `/api/auth/profile` · `/api/auth/password` | User |
| POST | `/api/auth/wishlist/:productId` | User |
| GET | `/api/categories` · `/api/categories/:slug` | Public |
| POST/PUT/DELETE | `/api/categories/:id` | Admin |
| GET | `/api/products?q=&category=&minPrice=&maxPrice=&rating=&sort=&page=` | Public |
| GET | `/api/products/slug/:slug` | Public |
| GET | `/api/products/:id/go` → redirect to Daraz affiliate link | Public |
| GET/POST/PUT/DELETE | `/api/products/:id` | Admin |
| GET/POST | `/api/reviews/product/:productId` | Public / User |
| DELETE | `/api/reviews/:id` | Owner or Admin |
| GET/POST/PUT/DELETE | `/api/banners` | Public / Admin |
| POST | `/api/upload` (form-data `image`) | Admin |
| GET | `/api/admin/stats` · `/api/admin/users` | Admin |

---

## 7. Deploying (production)

**Option A: one server (simplest)**
```bash
npm run build                 # builds frontend into frontend/dist
# in backend/.env set NODE_ENV=production and CLIENT_URL=https://yourdomain.com
npm start                     # Express serves the API and the built website
```
Works on a VPS (Hostinger, DigitalOcean, etc.) with PM2, or on Render/Railway.

**Option B: separate hosting**
- Backend on Render/Railway: set the env variables from `.env.example`.
- Frontend on Vercel/Netlify: set `VITE_API_URL=https://your-backend-url` and build with `npm run build`.
  Add a rewrite of all routes to `/index.html` (SPA).

Uploaded images are stored in `backend/uploads`. On hosts with temporary disks (Render free tier),
use image URLs instead of uploads, or connect a storage service like Cloudinary.

## 8. Project structure

```
dealdost/
├── backend/
│   ├── config/db.js
│   ├── controllers/   auth, category, product, review, banner, admin
│   ├── middleware/    auth (protect, adminOnly), error, upload
│   ├── models/        User, Category, Product, Review, Banner
│   ├── routes/
│   ├── seed/          sample data + seed script
│   ├── utils/         validators (strong password, Daraz URL), slugify, token
│   └── server.js
└── frontend/
    └── src/
        ├── components/   Navbar, Footer, HeroSlider, ProductCard, CategoryCard, Reviews, ...
        ├── pages/        Home, Products, ProductDetail, Login, Signup, Profile, ...
        ├── pages/admin/  Dashboard, Products, ProductForm, Categories, Banners, Users, Reviews
        ├── context/      AuthContext
        ├── hooks/        useSEO
        └── styles/       global.css (Daraz-style orange theme)
```

**Note:** DealDost is an independent affiliate site. Keep the affiliate disclosure visible and follow
the Daraz Affiliate Program terms.
