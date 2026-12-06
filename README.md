# DARAK | نظام إدارة العقارات

**DARAK** is a Real Estate Management System designed to manage properties, users, inquiries, purchase requests, contracts, and payments through a unified platform.

**DARAK** هو نظام لإدارة العقارات بيوفر منصة واحدة لإدارة الوحدات العقارية والعملاء والوكلاء وطلبات الشراء والعقود والمدفوعات.

---

## 1. Overview | نبذة عن المشروع

DARAK provides role-based dashboards for three types of users:

- **Admin:** Manages the platform, users, properties, and system activities.
- **Agent:** Manages assigned properties and handles customer inquiries and purchase requests.
- **Client:** Browses properties, saves favorites, and submits inquiries and purchase requests.

النظام بيوفر لوحات تحكم مختلفة حسب صلاحية المستخدم:

- **Admin:** إدارة المستخدمين والعقارات ومتابعة أنشطة النظام.
- **Agent:** إدارة العقارات ومتابعة استفسارات العملاء وطلبات الشراء.
- **Client:** تصفح العقارات وإضافة المفضلة وإرسال الاستفسارات وطلبات الشراء.

---

## 2. Tech Stack | التقنيات المستخدمة

### Frontend
- React
- Vite
- React Router
- CSS

### Backend
- Node.js
- Express.js
- REST API

### Database
- MySQL
- TiDB Cloud
- SQLite for local development

### Authentication & Security
- JWT Authentication
- bcrypt Password Hashing
- Google Sign-In

---

## 3. Main Features | المميزات الرئيسية

### Property Management
- Browse available properties.
- View property details and images.
- Manage property information.
- Support property images and videos.

### User Management
- Role-based access control.
- Admin, Agent, and Client accounts.
- Secure authentication.

### Customer Operations
- Submit purchase requests.
- Send property inquiries.
- Save favorite properties.
- Manage transactions and contracts.
- Track installments and payments.

### Dashboard
- Separate dashboards based on user roles.
- Manage properties and customer activities.
- Review system records and activities.

---

## 4. Project Structure | هيكل المشروع

```text
DARAK/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── ...
│
├── server/
│   ├── index.js
│   ├── seed.js
│   └── ...
│
├── api/
│   └── index.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

---

## 5. Requirements | المتطلبات

Before running the project, make sure you have:

- Node.js 22 or later.
- npm.
- A MySQL-compatible database.
- Git.

---

## 6. Local Installation | تشغيل المشروع محليًا

### Step 1 — Clone the Repository

```bash
git clone https://github.com/mokhedr11/Depi5-DevRoot.git
```

### Step 2 — Open the Project

```bash
cd Depi5-DevRoot
```

### Step 3 — Install Dependencies

```bash
npm install
```

### Step 4 — Configure Environment Variables

Create a `.env` file in the project root.

Add the required variables:

```env
MYSQL_URL=your_database_connection_url
JWT_SECRET=your_long_random_secret
GOOGLE_CLIENT_ID=your_google_client_id
PORT=5000
```

**Important:**
- Replace the example values with your actual configuration.
- Never upload your `.env` file to GitHub.
- Keep your database credentials and JWT secret private.

### Step 5 — Start the Backend

```bash
npm run dev:server
```

### Step 6 — Start the Frontend

Open another terminal in the project directory:

```bash
npm run dev:client
```

### Step 7 — Build the Frontend

```bash
npm run build
```

---

## 7. Demo Accounts | الحسابات التجريبية

The following accounts are provided for testing the system:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@darak.app` | `Admin@123` |
| Agent | `ali@darak.app` | `Agent@123` |
| Client | `ahmed@example.com` | `Client@123` |

> **Security Notice:** These are demo credentials. Do not use them for real production accounts. If this repository is public, avoid publishing passwords for accounts connected to your live database. Use separate demo accounts or change these passwords before making the repository public.

---

## 8. Database | قاعدة البيانات

DARAK uses a MySQL-compatible database hosted on TiDB Cloud.

The database stores information related to:

- Users
- Properties
- Property Images
- Property Videos
- Purchase Requests
- Transactions
- Contracts
- Installments
- Payments
- Customer Inquiries
- Audit Logs
- Favorites

Database configuration is managed through environment variables.

**Important:** Do not run database initialization or seed scripts against an existing production database unless you have reviewed their behavior and created a backup.

---

## 9. Authentication & Security | المصادقة والأمان

DARAK uses:

- **JWT:** JSON Web Token for authentication and session verification.
- **bcrypt:** For securely hashing user passwords.
- **Role-Based Access Control:** To restrict access based on user roles.
- **Google Sign-In:** For Google account authentication.

### What is JWT?

JWT stands for **JSON Web Token**.

It is a secure token used to verify a user's identity after login and authorize access to protected resources.

`JWT_SECRET` is the private key used by the backend to sign and verify these tokens.

Keep this secret private and never commit it to GitHub.

---

## 10. Deployment | النشر على Vercel

The project can be deployed using Vercel.

### Deployment Steps

1. Push the project to GitHub.
2. Open [Vercel](https://vercel.com/).
3. Import the GitHub repository.
4. Configure the required environment variables in Vercel Project Settings.
5. Deploy the project.
6. Test authentication, database connectivity, and the main application features.

### Required Environment Variables

| Variable | Description |
|---|---|
| `MYSQL_URL` | TiDB/MySQL database connection URL |
| `JWT_SECRET` | Secret used for JWT signing and verification |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |
| `PORT` | Backend server port, where required |

Make sure the production Google OAuth configuration includes your deployed domain.

### File Uploads

Vercel serverless environments do not provide permanent local file storage.

Uploaded files that need to remain available after deployment should be stored using a persistent external storage service.

---

## 11. Repository | مستودع المشروع

**GitHub Repository:**

https://github.com/mokhedr11/Depi5-DevRoot

---

## Team Members | أعضاء الفريق

This project was developed collaboratively by:

1. **Mohamed Ahmed Mohamed Abdelmegid Badawy Khedr**
2. **Youssef Ahmed Saeed Mahmoud**
3. **Ahmed Abd Elzaher Hasan Ahmed**
4. **Mohammed Reda Mohammed Arous**

## 12. Project Information | معلومات المشروع

**Project Name:** DARAK

**Category:** Real Estate Management System

**Type:** Full-Stack Web Application

**Frontend:** React

**Backend:** Node.js & Express.js

**Database:** TiDB Cloud / MySQL

---

© DARAK — Real Estate Management System