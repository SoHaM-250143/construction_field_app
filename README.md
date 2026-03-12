# ⬡ FieldForce — Construction Field Management App

A responsive React web application for managing construction site daily progress reports (DPR), built with Vite + React 18, CSS Modules, and React Router v6.

---

## 📸 Screenshots

The app features three core screens:
- **Login** — Mock auth with credential hint
- **Project List** — Card grid with search, status filter, and progress bars
- **DPR Form** — Multi-section form with photo upload and success confirmation

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18.2 | UI framework |
| React Router DOM | 6.22 | Client-side routing |
| Vite | 5.1 | Build tool & dev server |
| CSS Modules | Native | Component-scoped styles |
| Axios | 1.6 | HTTP client (installed, mock data used) |

**No external UI library** — all components are hand-built.

---

## ✅ Features Implemented

### Authentication
- [x] Email + password login form
- [x] Mock authentication (`test@test.com` / `123456`)
- [x] Session persistence via `sessionStorage`
- [x] Error message on failed login
- [x] Redirect to Project List on success
- [x] Password show/hide toggle
- [x] Protected routes (redirect to login if unauthenticated)

### Project List
- [x] 5 hard-coded projects with realistic data
- [x] Project Name, Status badge, Start Date, Location, Manager, Completion %
- [x] Card-based UI with status colour indicators (green/orange/blue)
- [x] Progress bar per project
- [x] Click card to open DPR form pre-filled with project
- [x] **Bonus: Search** by project name, location, or ID
- [x] **Bonus: Filter by status** (All / Active / On Hold / Completed)

### DPR Form
- [x] Project dropdown (pre-selected if navigated from card)
- [x] Date picker (today's date default, future dates disabled)
- [x] Weather dropdown (Sunny / Partly Cloudy / Cloudy / Rainy / Stormy / Foggy)
- [x] Work Description textarea (min 20 chars)
- [x] Worker Count number input (integer validation)
- [x] Supervisor name field
- [x] Remarks / Issues textarea (optional)
- [x] Photo upload: select up to 3 images, drag-and-drop support
- [x] Image preview thumbnails with remove button
- [x] File size validation (max 5MB per image)
- [x] Full form validation with user-friendly error messages
- [x] Success screen with DPR summary and generated report ID
- [x] Navigation back to Project List

### Responsive Design
- [x] Mobile-first layout (375px base)
- [x] Tablet layout (768px+)
- [x] Desktop layout (1280px+)
- [x] No horizontal scroll at any breakpoint
- [x] Touch-friendly tap targets

### UX & Accessibility
- [x] **Bonus: Dark/Light mode toggle** (persists via localStorage)
- [x] Toast notification system (success, error, info)
- [x] Page transition animations (fadeIn)
- [x] ARIA labels on interactive elements
- [x] Keyboard navigation support
- [x] Form field error announcements via `role="alert"`
- [x] Loading states on async operations

### Code Quality
- [x] Clean component structure (pages / components / context / utils / constants)
- [x] Context API for auth, theme, and toast (no prop drilling)
- [x] Reusable form field components (Input, Select, Textarea, FormField)
- [x] Centralised validation utilities
- [x] CSS custom properties (design tokens) for consistent theming

---

## ❌ Not Implemented

- Real backend / API integration (mock data only)
- DPR history / list view
- Photo compression before upload
- Offline support / PWA
- Unit tests
- i18n / localisation

---

## ⚠ Known Issues / Limitations

- Photos are previewed client-side only and not persisted (page refresh loses them)
- `sessionStorage` is used for auth — logging out in one tab does not affect other tabs
- Date picker appearance varies across browsers (no custom polyfill)
- The "View Details" button on project cards is non-functional (placeholder)

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18.0
- npm ≥ 9.0 (or pnpm / yarn)

### Clone & Install

```bash
git clone https://github.com/your-username/construction-field-management.git
cd construction-field-management
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run preview   # preview the production build
```

---

## 🔐 Login Credentials

```
Email:    test@test.com
Password: 123456
```

---

## 📁 Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── Button.jsx
│   ├── Button.module.css
│   ├── FormField.jsx   # Input, Select, Textarea wrappers
│   ├── FormField.module.css
│   ├── Navbar.jsx
│   ├── Navbar.module.css
│   ├── PrivateRoute.jsx
│   └── PrivateRoute.module.css
│
├── context/            # React Context providers
│   ├── AuthContext.jsx   # Authentication state
│   ├── ThemeContext.jsx  # Dark/light mode
│   ├── ToastContext.jsx  # Toast notifications
│   └── ToastContext.module.css
│
├── pages/              # Route-level page components
│   ├── Login.jsx
│   ├── Login.module.css
│   ├── ProjectList.jsx
│   ├── ProjectList.module.css
│   ├── DPRForm.jsx
│   ├── DPRForm.module.css
│   ├── NotFound.jsx
│   └── NotFound.module.css
│
├── constants/
│   └── index.js        # PROJECTS data, form schemas, options
│
├── utils/
│   └── index.js        # Validators, formatters, helpers
│
├── App.jsx             # Router & provider setup
├── main.jsx            # ReactDOM entry point
└── index.css           # Global styles & CSS variables
```

---

## 🎨 Design Decisions

- **Industrial aesthetic** — Dark-first design with amber (#F59E0B) accent, Barlow Condensed display font — chosen to feel at home in a construction context
- **CSS Modules** — Chosen over Tailwind to keep styles co-located, avoid class-name bloat, and demonstrate component-scoped styling discipline
- **Context API** — Auth, theme, and toast are all global concerns, cleanly separated into dedicated contexts rather than lifted state
- **Validation on blur** — Errors appear after a field is touched, not on first render, to avoid overwhelming the user

---

*Built as a technical assignment for Construction Field Management App.*
