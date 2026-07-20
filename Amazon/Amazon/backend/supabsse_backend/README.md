# Amazon Clone Backend (FastAPI + Supabase)

FastAPI backend for the Amazon Clone project. Data lives in Supabase
Postgres, and login/signup are handled entirely by **Supabase Auth**
(this backend just validates the JWT Supabase issues).

## 1. Create a Supabase project

1. Go to https://supabase.com → New Project.
2. Once it's created, go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret,
     server-side only — never expose it in frontend code)
3. Go to **Authentication → Providers** and make sure **Email** is enabled.
   (For quick local testing you can turn off "Confirm email" under
   Authentication → Settings, so signup doesn't require verifying an inbox.)

## 2. Set up the database

Open **SQL Editor** in your Supabase project and run the contents of
`supabase_schema.sql` (in this folder). It creates the `products`,
`cart_items`, `orders`, `order_items`, and `profiles` tables, enables
Row Level Security so users can only see their own cart/orders, and
seeds 8 demo products matching the frontend.

## 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in the 3 values from step 1:

```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 4. Install & run

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# --host 0.0.0.0 is required if you want to test the frontend from a
# phone/tablet on the same WiFi network. With the default 127.0.0.1,
# only this machine can reach the API. Then, on the phone, either:
#   1. open the frontend via this machine's LAN IP (e.g.
#      http://192.168.1.23/index.html) and js/config.js will
#      automatically point the API to that same IP, or
#   2. in Safari's console on the phone, run:
#      localStorage.setItem('apiBaseUrl', 'http://192.168.1.23:8000')
#      then reload the page.
```

The API is now live at `http://127.0.0.1:8000`.
Interactive docs (auto-generated): `http://127.0.0.1:8000/docs`

## How auth works

Signup/login happen **directly from the frontend** using `supabase-js`
(no password ever touches this backend):

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
const supabase = window.supabase.createClient(
  "https://YOUR_PROJECT.supabase.co",
  "your-anon-key"
);

const { data, error } = await supabase.auth.signInWithPassword({ email, password });
localStorage.setItem("access_token", data.session.access_token);
</script>
```

Every request to this backend then includes that token:

```js
fetch("http://127.0.0.1:8000/api/cart", {
  headers: { Authorization: "Bearer " + localStorage.getItem("access_token") }
});
```

## Endpoints

| Method | Path                         | Auth? | Description                          |
|--------|------------------------------|-------|---------------------------------------|
| GET    | /api/products                | No    | List products (`?category=`, `?search=`) |
| GET    | /api/products/{id}           | No    | Single product                        |
| GET    | /api/products/{id}/related   | No    | Related products (same category)      |
| GET    | /api/cart                    | Yes   | Get current user's cart               |
| POST   | /api/cart                    | Yes   | Add item `{product_id, quantity}`     |
| PUT    | /api/cart/{item_id}          | Yes   | Update quantity `{quantity}`          |
| DELETE | /api/cart/{item_id}          | Yes   | Remove one cart item                  |
| DELETE | /api/cart                    | Yes   | Clear entire cart                     |
| GET    | /api/orders                  | Yes   | List current user's past orders       |
| GET    | /api/orders/{id}             | Yes   | Single order with items               |
| POST   | /api/orders                  | Yes   | Checkout (cart → order, empties cart) |
| GET    | /api/profile                 | Yes   | Get name/email/phone/address          |
| PUT    | /api/profile                 | Yes   | Update name/phone/address             |

"Yes" auth routes require header: `Authorization: Bearer <supabase_access_token>`

## Project structure

```
backend/
├── requirements.txt
├── .env.example
├── supabase_schema.sql      ← run this in Supabase SQL editor
└── app/
    ├── main.py               ← FastAPI app + CORS
    ├── config.py             ← loads .env
    ├── supabase_client.py    ← admin client + per-user client factory
    ├── deps.py               ← JWT validation dependency
    └── routers/
        ├── products.py
        ├── cart.py
        ├── orders.py
        └── profile.py
```
