# DzTech Store Mobile — Full-Stack React Native E-Commerce App (TD–TP 5)

## 1. Student Information
- **Student Name:** BOUDISSA Farouk Radouane
- **Institution:** Higher National School of Advanced Technologies (ENSTA)
- **Module:** WAMD (Web & Mobile Application Development)
- **Assignment:** TD–TP 5: Build a Full-Stack E-Commerce Mobile App with React Native, Expo, Node.js, Express.js, and MongoDB

---

## 2. Application Description
**DzTech Store Mobile** is the React Native (Expo) mobile counterpart to the DzTech E-Commerce web application built in Labs 2–4. Rather than creating a new backend or database, it connects directly to the existing **Node.js / Express.js / MongoDB** REST API developed in **TD–TP 3** and **TD–TP 4**.

Users can browse live computer hardware and peripherals (laptops, monitors, keyboards, mice, audio gear, and PC components), search and filter products, inspect detailed hardware specifications, manage a persistent shopping cart, authenticate with JWT, and—when signed in—create, update, and delete products directly from their phone.

---

## 3. Technologies Used

| Tool / Technology | Purpose |
| :--- | :--- |
| **React Native & Expo (SDK 58)** | Cross-platform mobile application framework |
| **JavaScript (ES6+)** | Application and state logic |
| **React Navigation (`@react-navigation/bottom-tabs`, `@react-navigation/native-stack`)** | Tab and stack screen navigation |
| **Fetch API (`src/services/api.js`)** | HTTP communication with timeout and network/API error handling |
| **AsyncStorage (`@react-native-async-storage/async-storage`)** | Persistent JWT session, shopping cart, and theme preference |
| **`@expo/vector-icons` & `expo-linear-gradient`** | Sleek mobile icons and visual surfaces |
| **Expo Go** | Running and testing on a physical smartphone |
| **Node.js + Express.js + MongoDB (Reused from Labs 3–4)** | Existing REST API and JWT authentication backend |
| **Git / GitHub** | Version control and submission |

---

## 4. API Used (Reused Backend from Labs 3–4)
The mobile app reuses the deployed DzTech Express REST API:
- **Base URL:** `https://dztech-one.vercel.app/api` (configurable via `EXPO_PUBLIC_API_URL` in `.env`)

### Endpoints Consumed
| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend health & database status | Public |
| `GET` | `/api/products` | Retrieve full product catalog | Public |
| `GET` | `/api/products/:id` | Retrieve fresh details for a single product | Public |
| `POST` | `/api/products` | Create a new product | **JWT Required** |
| `PUT` | `/api/products/:id` | Update an existing product | **JWT Required** |
| `DELETE` | `/api/products/:id` | Delete a product | **JWT Required** |
| `POST` | `/api/auth/register` | Register a new user and obtain a JWT | Public |
| `POST` | `/api/auth/login` | Sign in and obtain a JWT | Public |
| `GET` | `/api/auth/me` | Verify persisted JWT session on app launch | **JWT Required** |

---

## 5. Main Features
- **Sleek Obsidian Dark & Pearl Light Theme:** Toggleable from the Catalog header or Account screen, persisted with `AsyncStorage`.
- **Dynamic Product Catalog (`ProductsScreen`):**
  - Live fetch from the REST API with animated skeleton loading cards and pull-to-refresh.
  - Real-time search, horizontal category filter pills, and sorting (`Featured`, `Price ↑`, `Price ↓`, `A–Z`).
  - Live API status indicator and retryable error banner for network or server failures.
- **Product Details (`ProductDetailsScreen`):**
  - Full-bleed hero image, discount and stock badges, parsed hardware specification chips, and full product overview.
  - Sticky bottom purchase bar with live **Add to Cart** status.
  - Authenticated **Edit** and **Delete** (with confirmation alert) controls.
- **Persistent Shopping Cart (`CartScreen`):**
  - Live tab-bar badge, quantity `− / +` steppers, item removal, clear-cart confirmation, subtotal/total calculation in `DZD`, and order confirmation state.
- **JWT Authentication & Product CRUD (`AccountScreen` & `ProductFormScreen`):**
  - Sign In and Register screens with inline validation, password visibility toggle, and automatic `Authorization: Bearer <token>` injection.
  - Startup token verification via `GET /api/auth/me` with graceful expiration handling.
  - Modal form to create (`POST`) and edit (`PUT`) products with live image preview.

---

## 6. Project Structure

```text
wamd-tp5/
├── App.js                              # Root provider shell (SafeArea, Theme, Auth, Cart)
├── app.json                            # Expo app configuration
├── package.json                        # Scripts and Expo SDK-compatible dependencies
├── .env.example                        # Optional EXPO_PUBLIC_API_URL override
└── src/
    ├── components/
    │   ├── ErrorBanner.js              # Reusable API/network error alert with Retry
    │   ├── ProductCard.js              # Sleek hardware card with badges & quick Add
    │   └── SkeletonCard.js             # Animated pulse loading placeholder
    ├── context/
    │   ├── AuthContext.js              # JWT persistence, /me verification & auth actions
    │   ├── CartContext.js              # Persistent shopping cart state
    │   └── ThemeContext.js             # Obsidian Dark / Pearl Light theme state
    ├── navigation/
    │   └── AppNavigator.js             # Bottom tabs (Catalog, Cart, Account) + Stack modals
    ├── screens/
    │   ├── AccountScreen.js            # Login, Register, Profile & Settings
    │   ├── CartScreen.js               # Shopping cart & checkout summary
    │   ├── ProductDetailsScreen.js     # Full product details & JWT Edit/Delete
    │   ├── ProductFormScreen.js        # Create / Edit product modal form
    │   └── ProductsScreen.js           # Live catalog, search, filters & pull-to-refresh
    ├── services/
    │   └── api.js                      # Fetch API client with timeout & error handling
    └── theme/
        └── theme.js                    # Color tokens, DZD formatter & product normalizer
```

---

## 7. Instructions for Running the Application

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API URL (Optional)
By default, the app connects directly to the deployed backend at `https://dztech-one.vercel.app/api`.
To point to a local backend instead, copy `.env.example` to `.env` and set your machine's LAN IP (or `10.0.2.2` for Android Emulator):
```env
EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:3000/api
```

### 3. Run on a Physical Smartphone with Expo Go
1. Install **Expo Go** from Google Play Store (Android) or App Store (iOS).
2. Start the Expo development server:
   ```bash
   npx expo start
   ```
   *(If your phone and computer are on different networks or behind a firewall, use `npx expo start --tunnel`.)*
3. Scan the QR code shown in the terminal using **Expo Go** (Android) or the Camera app (iOS).

### 4. Run on an Android Emulator
```bash
npm run android
```
