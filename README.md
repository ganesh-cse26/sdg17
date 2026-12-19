# Juntos Connect (SDG Connect) · SDG 17

**Juntos Connect** is a full-stack community action platform built around **UN Sustainable Development Goal 17 (Partnerships for the Goals)**. It solves the lack of a single unified platform where people facing social problems can find and connect directly with **volunteers, donors, NGOs, domain experts, and organizations** to turn solutions into real-world action across **SDG 1 to 16**.

---

## Key Features

- **Two-Way Problem Posting & Smart SDG 1–16 Matching**
  - **Post First → Auto-Categorize**: Type a social problem and the built-in classifier automatically detects and recommends the matching **SDG 1–16** category.
  - **Choose SDG First → Post Problem**: Browse all 16 SDGs first, pick a goal, and publish a problem directly under that goal.
- **5 Separate Role Dashboards**
  - **Public / People Dashboard**: Post & track social problems, monitor ₹ funds raised, and mark issues resolved.
  - **Volunteer Dashboard**: Discover open problems, accept/join missions, and message organizers on WhatsApp.
  - **Donor Dashboard**: Fund verified projects in **Indian Rupees (₹)** and track total contributions.
  - **Organization Dashboard**: Sponsor CSR initiatives in **₹**, assign experts, and collaborate with NGOs.
  - **NGO Dashboard**: Adopt community problems, coordinate volunteers, and connect with global grantmakers.
- **Stakeholder Directory Columns with Direct WhatsApp & Official Links**
  - Dedicated columns for **Volunteers**, **Experts**, **Donors**, and **NGOs / Organizations** displaying phone numbers, clickable `wa.me` WhatsApp chat links, and official website links.
- **Famous Funding Organizations & Global NGOs**
  - Verified directory including **Tata Trusts**, **Bill & Melinda Gates Foundation**, **UNDP**, **GEF Small Grants Programme**, **Ford Foundation**, **Rockefeller Foundation**, **Goonj**, **Smile Foundation**, **Akshaya Patra**, **UNICEF India**, **Wellcome Trust**, and **GiveIndia**.
- **Hybrid Persistence (Full-Stack + Static Fallback)**
  - Runs with the Node.js/Express REST API (`backend/`) and JSON/SQL database (`database/`), and automatically falls back to browser **IndexedDB + LocalStorage** when opened directly as static HTML (`frontend/index.html` or GitHub Pages).

---

## Project Structure

```text
juntos-connect/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions repository & syntax CI check
├── frontend/                      # Presentation Layer
│   ├── index.html                 # Main UI (Home, SDG 1–16, Login, 5 Role Dashboards)
│   ├── css/
│   │   └── styles.css             # Responsive styling (#10243a, #176b87, #19a7a0, #f4b942)
│   └── js/
│       ├── data.js                # SDG 1–16 metadata, keywords, famous orgs, seed fallback
│       ├── api.js                 # Hybrid REST API + IndexedDB/LocalStorage client
│       └── app.js                 # Auto-SDG matching, dashboards, WhatsApp & ₹ helpers
├── backend/                       # Application & REST API Layer (Node.js + Express)
│   ├── package.json
│   ├── server.js                  # Express server + static frontend host
│   ├── routes/
│   │   ├── auth.js                # /api/auth/* (register, login, demo role switch)
│   │   ├── problems.js            # /api/problems/* (CRUD, classify, support, status)
│   │   ├── directory.js           # /api/directory/* (Volunteers, Experts, Donors, NGOs)
│   │   └── contact.js             # /api/state, /api/contact, /api/reset
│   └── utils/
│       ├── authHash.js            # SHA-256 password hashing utility
│       └── sdgClassifier.js       # Server-side SDG 1–16 keyword classifier
├── database/                      # Data & Persistence Layer
│   ├── schema.sql                 # Relational SQL schema (users, problems, actions, etc.)
│   ├── seed.json                  # Initial ₹ & SDG 1–16 dataset
│   └── db.js                      # Database repository adapter
├── .env.example                   # Sample environment variables
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── package.json
└── index.html                     # Root entry redirect to ./frontend/index.html
```

---

## Getting Started

### Option 1: Run Full-Stack (Frontend + Backend + Database)

Prerequisites: **Node.js 18+** and **npm**

```bash
# 1. Install backend dependencies
npm run install:all

# 2. (Optional) Configure environment variables
cp .env.example .env

# 3. Start the Express server (serves API + Frontend)
npm start
```

Open **http://localhost:5000** in your browser.

### Option 2: Open Frontend Directly (Zero Setup / GitHub Pages)

Simply open `frontend/index.html` (or root `index.html`) in any modern browser. The frontend automatically detects that the Node server is offline and runs on its built-in **IndexedDB + LocalStorage** database.

---

## Demo Accounts (1-Click Login Supported)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Public / People** | `public@juntos.org` | `1234` |
| **Volunteer** | `volunteer@juntos.org` | `1234` |
| **Donor** | `donor@juntos.org` | `1234` |
| **Organization** | `org@juntos.org` | `1234` |
| **NGO** | `ngo@juntos.org` | `1234` |

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/state` | Fetch full platform state (`problems`, `directory`, `actions`, `inquiries`) |
| `POST` | `/api/auth/register` | Register a new user under one of the 5 roles |
| `POST` | `/api/auth/login` | Authenticate user credentials |
| `GET` | `/api/problems` | List or filter social problems by `sdg` or search query `q` |
| `POST` | `/api/problems` | Publish a social problem (auto-classifies SDG if omitted) |
| `POST` | `/api/problems/classify` | Classify problem text into ranked SDG 1–16 matches |
| `POST` | `/api/problems/:id/support` | Record volunteer join, NGO adoption, or ₹ donation |
| `PATCH` | `/api/problems/:id/status` | Update problem status (`Open`, `In Action`, `Resolved`) |
| `GET` | `/api/directory` | List Volunteers, Experts, Donors, and NGOs |
| `POST` | `/api/directory` | Add a new helper/donor/NGO to the directory |
| `POST` | `/api/contact` | Save a coordination desk inquiry |

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Juntos Connect (Frontend, Backend, Database & Docs)"
git branch -M main
git remote add origin https://github.com/<your-username>/juntos-connect.git
git push -u origin main
```

---

## License

Released under the [MIT License](LICENSE).
