<div align="center">

# 🏡 FIXNEST
### SMARTER COMMUNITIES · BETTER LIVING

**A Full-Stack Community Issue Reporting & Service Management Platform**

Report community problems, connect with service providers, and track issues from submission to resolution — all in one place.

![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/API-Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

**REPORT · TRACK · RESOLVE**
## 🚀 Live Deployment

| Component | Platform | Live Link |
|---|---|---|
| Frontend | Vercel | [Open FIXNEST Website](https://fixnest-app.vercel.app/) |
| Backend | Render | [Open FIXNEST API](https://fixnest-0gej.onrender.com) |

**🌐 Live Application:** [https://fixnest-app.vercel.app/](https://fixnest-app.vercel.app/)

**Deployment Status:** Frontend hosted on Vercel and backend hosted on Render.</div>

---

## 📑 Table of Contents
1. [About FIXNEST](#-about-fixnest)
2. [Problem Statement](#-problem-statement)
3. [Objectives](#-objectives)
4. [User Roles](#-user-roles)
5. [Features](#-features)
6. [Application Workflows](#-application-workflows)
7. [Technology Stack](#-technology-stack)
8. [System Architecture](#-system-architecture)
9. [Database Design](#-database-design)
10. [Project Structure](#-project-structure)
11. [Installation and Setup](#-installation-and-setup)
12. [Security](#-security)
13. [Testing Checklist](#-testing-checklist)
14. [Future Enhancements](#-future-enhancements)

## 🌐 About FIXNEST

**FIXNEST** is a web-based residential community issue reporting and service management platform. It provides a centralized space where residents can report maintenance problems, view issues raised by their neighbours, track report progress, and request assistance from service providers.

Administrators can manage resident information, oversee community issues, and manage service providers. Providers can view service requests and accept or decline them.

FIXNEST aims to make residential community maintenance more **organized, transparent, and accessible** by connecting residents, service providers, and administrators through one platform.

## ❗ Problem Statement

In many residential communities, maintenance complaints are communicated through informal channels such as calls, messages, or direct conversations. This can make it difficult to:

- Keep all complaints organized in one place.
- Track the progress of a reported problem.
- Identify repeated reports about the same unresolved issue.
- Know what problems are affecting the wider community.
- Find and coordinate with suitable service providers.
- Keep residents informed about actions taken.

FIXNEST addresses these challenges through a centralized, role-based web application.

## 🎯 Objectives

- Provide a convenient platform for reporting community issues.
- Verify residents using official residential records.
- Maintain a shared view of reported community problems.
- Allow residents to upvote issues and show community support.
- Track issues through clearly defined statuses.
- Connect residents with suitable service providers.
- Support priority-based service provider requests.
- Notify residents about relevant service request updates.
- Give administrators tools to manage the platform.

## 👥 User Roles

### 🏠 Resident
Residents can:
- Register using details that match official resident records.
- Log in to their resident account.
- View their profile and verified residential address.
- Update their phone number.
- Report issues with a title, category, description, and optional image.
- Browse community issues and upvote reports.
- View their own submissions in **My Reports**.
- Browse approved service providers.
- Request service for an eligible unresolved issue.
- Receive in-app notifications about request updates.

### 🧰 Service Provider
Service providers can:
- Log in through the provider portal.
- Access the provider dashboard.
- View service requests sent to them.
- Accept or decline requests.
- Respond to requests based on their service category and availability.

Provider information includes details such as name, contact information, service category, experience, description, society, availability, rating, and approval status.

### 🛡️ Administrator
Administrators oversee the community platform through the admin dashboard. It includes:
- **Resident Management:** manage resident information and official resident records.
- **Service Provider Management:** review and manage provider information and approval.
- **Issue Management:** view community reports and manage issue progress.

## ✨ Features

### 🔐 1. Official Resident Verification
During resident registration, the submitted details are checked against the official resident records stored in the database. The verification uses:
- Name
- Email address
- Society / apartment
- Block
- Floor
- Flat number

Registration is accepted only when the details match an official resident record. This helps prevent unauthorized users from registering as residents of a community.

### 👤 2. Resident Profile
The profile displays the resident's name, email, phone number, verification status, registered apartment, block, floor, flat number, and account creation date. Residents can update their phone number, while the registered address is read-only through the resident profile update feature.

### 📝 3. Issue Reporting
Residents can submit:
- Issue title
- Category
- Description
- Optional image

Supported categories:
- Streetlight
- Water Leak
- Pothole
- Garbage
- Electrical
- Other

The backend associates a report with the authenticated resident and their registered address rather than relying on address details submitted by the browser.

### 🏘️ 4. Community Issues
Residents can browse reports submitted within the community, view their details and status, and upvote issues to show support. This makes shared community problems more visible.

### 📋 5. My Reports
Residents can view the issues submitted from their own account and follow their current status from a dedicated page.

### 🧰 6. Service Provider Directory
Residents can browse approved providers and find services based on the required category. Provider profiles contain service-related information such as experience, description, and availability.

### 🤝 7. Service Request Management
For an eligible unresolved issue, a resident can select preferred providers and arrange them by priority. Providers can accept or decline requests. If a provider declines, the request can move to the next preferred provider. The resident is updated about the responses, including when all selected providers decline.

The system restricts residents to requesting service for their own eligible unresolved issues and prevents duplicate active requests for the same issue.

### 🔔 8. In-App Notifications
The notification bell lets residents view updates related to service request activity. Notifications support unread/read status and can be marked as read.

### 🧭 9. Separate Role Dashboards
FIXNEST provides separate portal experiences for residents, service providers, and administrators, keeping each role's operations organized.

## 🔄 Application Workflows

### Resident and issue workflow

<div align="center">

**REGISTER** → **VERIFY** → **REPORT ISSUE** → **TRACK PROGRESS** → **RESOLUTION**

</div>

1. A resident registers with their residential details.
2. The backend checks the details against official resident records.
3. A verified resident submits a community issue.
4. The issue is stored with the resident's authenticated account and registered address.
5. The issue appears in the community issue listing.
6. Administrators manage its progress.
7. The resident follows the report through My Reports.

### Issue status lifecycle

| Status | Description |
|---|---|
| **Reported** | A resident has submitted the issue. |
| **Verified** | The issue has been reviewed and verified. |
| **Assigned** | The issue has been assigned for handling. |
| **In Progress** | Work on the issue is underway. |
| **Resolved** | The issue has been resolved. |

### Service request workflow

1. The resident selects one of their eligible unresolved issues.
2. The resident selects preferred service providers and sets their priority.
3. The service request is created.
4. A provider accepts or declines the request.
5. If declined, the request can proceed to the next preferred provider.
6. If accepted, the request is updated and the resident is notified.
7. If all selected providers decline, the resident receives an update.

## 🧰 Technology Stack

| Layer | Technology | Usage |
|---|---|---|
| Frontend | React | User interface and reusable components |
| Styling | CSS3 and inline React styles | Page layout and visual design |
| Language | JavaScript | Frontend and backend logic |
| Runtime | Node.js | Backend runtime |
| Framework | Express.js | API routes and server |
| Database | MongoDB | Persistent application data |
| ODM | Mongoose | Schemas, models, and database operations |
| Authentication | JSON Web Token (JWT) | Protected user sessions and routes |
| Password security | bcryptjs | Password hashing and comparison |
| HTTP client | Axios | Frontend-to-backend communication |
| File uploads | Multer | Issue image upload handling |
| Version control | Git and GitHub | Source-code management |

## 🏗️ System Architecture

FIXNEST follows a client-server architecture:

```text
┌────────────────────────────────────────┐
│              REACT FRONTEND            │
│                                        │
│   Resident Portal                      │
│   Service Provider Portal              │
│   Administrator Portal                 │
└───────────────────┬────────────────────┘
                    │
                    │ HTTP requests (Axios)
                    ▼
┌────────────────────────────────────────┐
│          NODE.JS + EXPRESS API         │
│                                        │
│   Authentication and Authorization     │
│   Profile and Resident Management      │
│   Issue Management                     │
│   Provider Management                  │
│   Service Request Management           │
│   Notification Management              │
└───────────────────┬────────────────────┘
                    │
                    │ Mongoose
                    ▼
┌────────────────────────────────────────┐
│                MONGODB                 │
│                                        │
│   Users · Residents · Issues           │
│   Service Providers · Service Requests │
│   Notifications                        │
└────────────────────────────────────────┘
```

The React frontend sends requests to the Express API. The backend authenticates users, validates permissions, executes application logic, and uses Mongoose to read and update MongoDB documents.

## 🗄️ Database Design

FIXNEST uses MongoDB collections represented by Mongoose models.

| Model | Purpose |
|---|---|
| **User** | Stores account details, hashed password, role, resident verification status, phone, and residential details. |
| **Resident** | Stores official resident records used during registration verification. |
| **Issue** | Stores issue title, reporter, category, description, status, location, image, and upvote information. |
| **ServiceProvider** | Stores provider details, service category, experience, availability, approval status, and rating information. |
| **ServiceRequest** | Stores the issue, resident, preferred providers, provider priority, responses, and request status. |
| **Notification** | Stores the recipient, related service request, notification message/type, and read status. |

### Main data relationships

- A **User** account has a role: resident, provider, or administrator.
- An **Issue** is associated with the resident who reported it.
- A **ServiceRequest** is associated with an issue and the resident who created it.
- A service request maintains references to preferred providers and their responses.
- A **Notification** belongs to a recipient and may reference a related service request.

MongoDB document references connect related records where required.

## 📁 Project Structure

```text
FIXNEST/
│
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Resident.js
│   │   ├── Issue.js
│   │   ├── ServiceProvider.js
│   │   ├── ServiceRequest.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── issueRoutes.js
│   │   ├── providerroutes.js
│   │   ├── serviceRequestRoutes.js
│   │   └── profileRoutes.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── apartment-bg.jpeg
│   ├── src/
│   │   ├── components/
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── AdminLogin.jsx
│   │   ├── ProviderLogin.jsx
│   │   ├── ProviderDashboard.jsx
│   │   ├── ResidentProfile.jsx
│   │   ├── ReportIssue.jsx
│   │   ├── MyReports.jsx
│   │   ├── ServiceProviders.jsx
│   │   ├── NotificationBell.jsx
│   │   └── ...
│   └── package.json
│
└── README.md
```

*This is a high-level view of the main project files. Other files and folders may also exist in the repository.*

## 🚀 Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or a local MongoDB server
- Git
- Visual Studio Code or another code editor

### 1. Clone the repository

```bash
git clone https://github.com/ananyacs22/FIXNEST.git
cd FIXNEST
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Use your own MongoDB connection string and a strong secret value for JWT.

### 4. Start the backend

From the `backend` folder:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local development URL printed in the terminal. In the current Vite setup, it is typically:

```text
http://localhost:5173
```

Keep both terminals running while using FIXNEST.

## 🔒 Security and Access Control

The application includes several security measures:

- Passwords are hashed with bcryptjs before storage.
- JWT authentication protects private API routes.
- Backend middleware checks the authenticated user and role.
- Resident registration is validated against official resident records.
- Resident-only issue and service-request actions require a verified resident.
- Issue creation uses the authenticated resident's stored details and address.
- The resident profile update route allows phone updates, not address changes.
- Duplicate unresolved issue reports for the same category and location are restricted.
- Duplicate active service requests for the same issue are restricted.
- Administrative operations are limited to administrator accounts.

## 🧪 Testing Checklist

Use this checklist when testing the application:

### Resident
- [ ] Register with details matching an official resident record.
- [ ] Confirm incorrect resident details are rejected.
- [ ] Log in with a valid resident account.
- [ ] View profile and verified address.
- [ ] Update the phone number.
- [ ] Submit an issue with and without an image.
- [ ] Confirm the issue appears in Community Issues.
- [ ] Upvote a community issue.
- [ ] View submitted issues in My Reports.
- [ ] Confirm an unverified account cannot submit an issue or service request.

### Service Provider
- [ ] Log in through the provider portal.
- [ ] View service requests.
- [ ] Accept a request.
- [ ] Decline a request.
- [ ] Confirm the next preferred provider is handled correctly.

### Administrator
- [ ] Log in through the admin portal.
- [ ] View and manage resident records.
- [ ] Manage provider approval.
- [ ] View community issues.
- [ ] Update issue status.

### Notifications
- [ ] Open the notification bell.
- [ ] Confirm relevant service request updates appear.
- [ ] Mark a notification as read.

## 🛣️ Future Enhancements

The following features are planned for future development:

- **Mobile Push Notifications:** Notify residents and providers even when they are not actively using the website.
- **Provider Ratings and Reviews:** Allow residents to rate completed services and provide feedback.
- **Advanced Admin Analytics:** Add charts, issue statistics, and service-management insights.
- **Expanded Community Engagement:** Add richer comments, issue following, and update features.
- **Comprehensive Testing and Security:** Expand automated tests, validation, and security checks.
- **Mobile Application:** Explore Android and iOS support after the web platform is completed and tested.

## 🌱 Project Vision

A better community begins when residents can raise concerns, administrators can act on them, and everyone can see the progress.

FIXNEST brings these groups together in one platform to make community maintenance easier to report, manage, and resolve.

<div align="center">

---

