# JobTrack – Job Application Tracking System

JobTrack is a MERN stack web application designed to help users manage and track their job applications in one place.

It allows users to maintain application records, update application statuses, monitor progress through a dashboard, and store application data in MongoDB.

## Features

- Dashboard with application statistics.
- Add new job applications.
- View saved job applications.
- Edit existing application details.
- Delete job applications.
- Track application statuses such as Applied, Interview, Offered and Rejected.
- MongoDB database integration.
- React-based user interface.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development server |
| Node.js | Backend runtime |
| Express.js | Backend API |
| MongoDB Atlas | Database |
| Mongoose | MongoDB object modelling |
| JavaScript | Application development |
| Git & GitHub | Version control |

## Project Structure

```text
JobTrack/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Ashish45188/JobTrack.git
cd JobTrack
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file using the provided `server/.env.example` and configure the required environment variables, including your MongoDB connection string and authentication secrets.

Start the backend:

```bash
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create the frontend environment file using `client/.env.example` and configure the required values.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Database

JobTrack uses MongoDB Atlas to store job application information.

Mongoose is used for database connectivity and data modelling.

Sensitive database credentials are stored in environment variables and are not included in the public repository.

## Testing

The following application workflows have been manually tested:

- Creating a job application.
- Saving application data in MongoDB.
- Updating an existing application.
- Deleting an application.
- Checking dashboard statistics.

## Screenshots and Demo

Screenshots and demonstration links will be added here.

## AI Development Experience – Code0

The Frigga Cloud Labs assessment requires the use of the Code0 VS Code Extension.

The following section will document 3–5 actual Code0-assisted development activities, the changes made, independent verification and final outcomes.

*Only verified Code0 activities will be documented here.*

## Future Improvements

- Improve application validation and error handling.
- Add further analytics and reporting.
- Improve deployment and production configuration.

## Author

**Ashish Shedge**

GitHub: [Ashish45188](https://github.com/Ashish45188)

Project Repository: [JobTrack](https://github.com/Ashish45188/JobTrack)