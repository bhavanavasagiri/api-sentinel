# 🛡️ API Sentinel
### Smart API Monitoring & Reliability Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify)](https://api-sentinel-bhavana.netlify.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

API Sentinel is a full-stack API monitoring and reliability platform that helps developers monitor API availability, track response times, detect failures, and manage incidents through a centralized dashboard.

**Live Application:** https://api-sentinel-bhavana.netlify.app

---

## 📌 Project Overview

Modern applications depend on multiple APIs for essential operations. When an API becomes unavailable, responds slowly, or returns unexpected errors, it can affect the reliability and performance of an entire application.

Manually checking endpoints is time-consuming and provides limited visibility into API health.

API Sentinel addresses this problem by providing an automated monitoring platform where developers can register API endpoints, configure monitoring intervals, track performance, and identify service disruptions.

A dedicated monitoring process periodically sends HTTP requests to registered endpoints and stores health-check results. These results are used to track API availability, identify failures, and manage incidents.

## ✨ Key Features

- **API Endpoint Management:** Register, update, and delete API endpoints.
- **Automated Health Checks:** Periodically send HTTP requests to registered endpoints.
- **Response-Time Monitoring:** Measure and record API response latency.
- **Uptime Tracking:** Monitor API availability using recorded health checks.
- **Failure Detection:** Identify unsuccessful responses and endpoint failures.
- **Incident Management:** Automatically create incidents when endpoints become unhealthy and track their recovery.
- **Monitoring History:** Store historical health-check results.
- **Dashboard Analytics:** View endpoint statistics, operational status, response times, and incidents.
- **User Authentication:** Secure registration and login using password hashing and JWT authentication.
- **Account Settings:** Manage account-related settings and change passwords.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Monitoring | Node-Cron, Axios |
| Serverless Deployment | Netlify Functions |
| Hosting | Netlify |
| Version Control | Git, GitHub |

## 🏗️ Application Architecture

API Sentinel is organized into three main application components:

```text
API Sentinel
│
├── client/
│   └── React frontend
│       ├── Dashboard
│       ├── Endpoint Management
│       ├── Incidents
│       └── Settings and Authentication
│
├── server/
│   └── Express backend
│       ├── REST API routes
│       ├── Authentication
│       ├── Endpoint management
│       └── PostgreSQL integration
│
├── worker/
│   └── Monitoring system
│       ├── Scheduled health checks
│       ├── Response-time measurement
│       ├── Failure detection
│       └── Incident processing
│
└── netlify/
    └── functions/
        ├── api.js
        └── monitor.js
```

### Monitoring Workflow

1. A developer registers an API endpoint.
2. The endpoint and its monitoring configuration are stored in PostgreSQL.
3. The monitoring process identifies endpoints due for a health check.
4. An HTTP request is sent to the endpoint.
5. The response status, response time, and errors are recorded.
6. Failures can trigger incident creation.
7. Recovery is detected and the corresponding incident is resolved.
8. Updated information is reflected in the dashboard.

## 🗄️ Database

API Sentinel uses PostgreSQL hosted on Neon.

The database maintains the following core entities:

- **Users:** User account and authentication information.
- **Endpoints:** Registered APIs and monitoring configuration.
- **Health Checks:** Historical API monitoring results.
- **Incidents:** Records of endpoint failures and recoveries.

## 🚀 Running Locally

### Prerequisites

- Node.js and npm
- PostgreSQL database or Neon account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/bhavanavasagiri/api-sentinel.git
cd api-sentinel
```

### 2. Install dependencies

Install root dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd client
npm install
cd ..
```

Install backend dependencies:

```bash
cd server
npm install
cd ..
```

Install worker dependencies:

```bash
cd worker
npm install
cd ..
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and configure your PostgreSQL connection:

```env
DATABASE_URL=your_postgresql_connection_string
```

Create a `server/.env` file:

```env
JWT_SECRET=your_secure_jwt_secret
PORT=5001
```

Alternatively, configure the individual `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` variables when using a local PostgreSQL database instead of `DATABASE_URL`.

**Important:** Never commit `.env`, `.env.local`, database credentials, or JWT secrets to GitHub.

### 4. Start the backend

Open a terminal:

```bash
cd server
npm start
```

Backend runs locally on port `5001`.

### 5. Start the monitoring worker

Open another terminal:

```bash
cd worker
npm start
```

The worker starts monitoring endpoints and runs scheduled checks.

### 6. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local frontend at:

http://localhost:5173

Backend health-check endpoint:

http://localhost:5001/api/health

## ☁️ Deployment

API Sentinel is deployed using Netlify and Neon.

- **Frontend:** Hosted on Netlify.
- **Backend:** Express application deployed through Netlify Functions.
- **Database:** Neon-hosted PostgreSQL.
- **Scheduled Monitoring:** Netlify Scheduled Function configured to execute the monitoring process every minute.

Production environment variables are configured through Netlify's environment variable settings.

## 🔒 Security Considerations

- Passwords are hashed using bcrypt.
- JWT-based authentication protects authenticated operations.
- Environment variables are used for sensitive configuration.
- Endpoint URL safety validation is included in the monitoring system.

## 🎯 Project Goals and Learning Outcomes

This project demonstrates practical experience with:

- Full-stack web application development.
- REST API design and backend integration.
- Relational database design and PostgreSQL queries.
- Authentication and authorization.
- Background processing and scheduled tasks.
- API reliability and performance monitoring.
- Serverless deployment and production configuration.
- Git-based version control and project documentation.

## 🔮 Future Enhancements

- Email and notification alerts for endpoint failures.
- Advanced uptime and latency analytics.
- Historical performance charts and reports.
- Custom monitoring intervals and additional HTTP methods.
- Team-based monitoring and collaboration.
- More comprehensive automated testing.

## 👩‍💻 Author

**Bhavana Vasagiri**

Computer Science and Engineering Student

GitHub: [@bhavanavasagiri](https://github.com/bhavanavasagiri)

---

⭐ If you find this project interesting, consider giving the repository a star!
