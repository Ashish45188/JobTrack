# JobTrack â€“ Job Application Tracker

A MERN stack web application that helps job seekers organize, manage, and track their job applications in one place.

## Overview

JobTrack is a job application management system developed using MongoDB, Express.js, React.js, and Node.js. It allows users to maintain their job application records, monitor application statuses, and view an overview of their job search progress through a dashboard.

The main goal is to make the job application tracking process simple, organized, and efficient.

## Features

- **Dashboard:** View an overview of job application statistics.
- **Add Applications:** Create and save new job application records.
- **View Applications:** Display saved job applications.
- **Edit Applications:** Update existing application information.
- **Delete Applications:** Remove application records.
- **Status Tracking:** Track application progress, including Applied, Interview, Offered, and Rejected statuses.
- **MongoDB Storage:** Store application information in MongoDB.
- **REST API:** Communicate between the React frontend and Express backend.
- **Environment Configuration:** Keep sensitive configuration values in environment variables.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| Node.js | JavaScript runtime |
| Express.js | Backend API |
| MongoDB Atlas | Database |
| Mongoose | MongoDB object modeling |
| JavaScript | Application development |
| Git & GitHub | Version control and source code hosting |

## Project Architecture

```text
JobTrack/
â”‚
â”œâ”€â”€ client/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ assets/
â”‚   â”‚   â”œâ”€â”€ App.jsx
â”‚   â”‚   â”œâ”€â”€ App.css
â”‚   â”‚   â”œâ”€â”€ api.js
â”‚   â”‚   â”œâ”€â”€ index.css
â”‚   â”‚   â””â”€â”€ main.jsx
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ server/
â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”œâ”€â”€ auth.js
â”‚   â”‚   â””â”€â”€ db.js
â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â””â”€â”€ requireAuth.js
â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”œâ”€â”€ Application.js
â”‚   â”‚   â””â”€â”€ User.js
â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ applicationRoutes.js
â”‚   â”‚   â””â”€â”€ authRoutes.js
â”‚   â”œâ”€â”€ test/
â”‚   â”‚   â””â”€â”€ models.test.js
â”‚   â”œâ”€â”€ .env.example
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ server.js
â”‚
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/Ashish45188/JobTrack.git
cd JobTrack
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure the required environment variables, including your MongoDB connection URI and authentication secrets.

Do not upload your `.env` file or database credentials to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs on port `5000` by default.

### 3. Frontend Setup

Open a separate terminal:

```bash
cd client
npm install
```

Create the frontend `.env` file using the provided `.env.example` and configure the backend API URL as required.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your terminal, usually:

```text
http://localhost:5173
```

## Database

JobTrack uses MongoDB with Mongoose for database operations.

Application data is stored in MongoDB. The backend uses environment variables for database configuration.

## Testing and Verification

The following application operations were manually checked during development:

- Adding a job application.
- Saving application information to MongoDB.
- Retrieving saved applications.
- Updating an existing application.
- Deleting an application.
- Checking dashboard statistics after application changes.
- Starting the backend after establishing the MongoDB connection.

Testing was performed locally during development.

## Development Activities with Code0

Code0 was used as a development assistant during the project. The following activities are based on the available development history.

### 1. Project Structure Review
- **Task:** Reviewed the initial MERN project structure.
- **Code0 Contribution:** Assessed the React/Vite starter and backend structure.
- **Independent Verification:** Reviewed the current project files and compared them with the initial assessment.
- **Outcome:** Identified the initial project scaffolding and pending application functionality.

### 2. Express API Setup
- **Task:** Set up the initial Express backend.
- **Code0 Contribution:** Helped implement CORS, Helmet, Morgan, JSON parsing, configurable port, and a health endpoint.
- **Independent Verification:** Checked the backend locally.
- **Outcome:** Established the initial Express API structure.

### 3. MongoDB Connection Setup
- **Task:** Implemented the Mongoose database connection and startup flow.
- **Code0 Contribution:** Helped create the database connection module and configure server startup.
- **Independent Verification:** Independently troubleshot DNS and authentication configuration and verified successful MongoDB connection.
- **Outcome:** Successfully connected MongoDB and started the backend on port 5000.

### 4. Database Error Diagnostics
- **Task:** Improved MongoDB connection error diagnostics.
- **Code0 Contribution:** Helped improve error logging and check JavaScript syntax.
- **Independent Verification:** Reviewed local backend output and configuration.
- **Outcome:** Improved debugging information while avoiding exposure of database credentials.

Code suggestions were reviewed and the application was independently tested during development.

## Known Limitations and Future Improvements

- Add more comprehensive automated API and frontend tests.
- Improve form validation and user feedback.
- Add filtering and searching by company, role, and application status.
- Add deployment and a live demo.
- Improve responsive design and accessibility.

## Author

**Ashish Shedge**

GitHub: [Ashish45188](https://github.com/Ashish45188)

Project Repository: [JobTrack](https://github.com/Ashish45188/JobTrack)

---

*JobTrack â€“ Organize your applications. Track your progress. Move closer to your next opportunity.*

## Screenshots

### Dashboard
![JobTrack Dashboard](project-images/dashboard.png)

### Applications
![Job Applications](project-images/applications.png)

### Analytics
![JobTrack Analytics](project-images/analytics.png)
