# PathSeeker

### AI-Powered Career Guidance Platform

PathSeeker is a career guidance platform built to help students, fresh graduates, and career switchers find the right career direction.

It brings career discovery, personalized recommendations, learning resources, videos, career stories, bookmarks, and an AI assistant together in one place.

The idea behind PathSeeker is simple: **help users understand their options, identify the skills they need, and find a practical path forward.**

---

## Live Project

| Platform          | Link                                                |
| ----------------- | --------------------------------------------------- |
| Live Application  | https://pathh-seeker.vercel.app                     |
| Backend API       | https://path-seeker-production-ecd0.up.railway.app  |
| GitHub Repository | https://github.com/muhammadezaananjum15/path-seeker |

---

## Features

### Career Quiz

PathSeeker includes a multi-section career quiz designed to understand a user's:

* Skills
* Interests
* Personality
* Values
* Career preferences

The quiz contains **5 sections** and matches users with relevant career options from a database containing **1,000+ career paths**.

### Career Explorer

Users can explore different technology and high-growth careers with information such as:

* Salary ranges
* Demand levels
* Required skills
* Growth rates
* Career descriptions

This helps users compare different career options before deciding what to pursue.

### Resource Hub

The Resource Hub provides downloadable career resources to help users prepare for their professional journey.

Resources include:

* ATS-friendly resume templates
* Resume guides
* Cloud computing roadmaps
* Interview handbooks
* Career preparation resources

### Multimedia Center

PathSeeker includes a collection of **100+ curated YouTube videos** organized by different topics.

Users can find learning content related to:

* Artificial Intelligence
* Cybersecurity
* Web Development
* UI/UX Design
* Cloud Computing
* Other technology fields

### AI Career Assistant

The platform includes an AI-powered career assistant that helps users with career-related questions.

The assistant can provide guidance about:

* Career choices
* Required skills
* Learning paths
* Technology fields
* Career development

### Blog and Career Stories

PathSeeker also provides career-related articles and real-world career stories.

Content is retrieved through external APIs so users can discover additional industry information and career experiences.

### Bookmarks

Users can bookmark careers and resources they find useful.

Saved items can be accessed later from their account.

### Authentication

PathSeeker includes a complete authentication system with:

* Email registration
* OTP verification
* JWT access tokens
* JWT refresh tokens
* Protected routes
* User sessions

---

# Tech Stack

## Frontend

<p>
<img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/Framer_Motion-EF008C?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion">
<img src="https://img.shields.io/badge/Zustand-443E38?style=for-the-badge" alt="Zustand">
<img src="https://img.shields.io/badge/Axios-5A29E6?style=for-the-badge&logo=axios&logoColor=white" alt="Axios">
</p>

## Backend

<p>
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js">
<img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
<img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" alt="Mongoose">
<img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT">
<img src="https://img.shields.io/badge/Nodemailer-22B573?style=for-the-badge" alt="Nodemailer">
</p>

## APIs and Services

<p>
<img src="https://img.shields.io/badge/Google_Gemini_API-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini API">
<img src="https://img.shields.io/badge/YouTube_API-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube API">
<img src="https://img.shields.io/badge/Gmail_SMTP-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Gmail SMTP">
</p>

## Deployment

<p>
<img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
<img src="https://img.shields.io/badge/Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white" alt="Railway">
<img src="https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas">
</p>

---

# API Integration

PathSeeker uses external APIs and services to support some of its core features.

* **Google Gemini API** — powers the AI career assistant
* **YouTube API** — provides curated learning videos
* **External content APIs** — provide career articles and stories
* **Gmail SMTP** — used for sending OTP verification emails

API keys and sensitive credentials are stored securely as environment variables and are not included in the public source code.

---

# Project Architecture

PathSeeker uses a separate frontend and backend architecture.

```text
                    PathSeeker
                        |
             +----------+----------+
             |                     |
         Frontend               Backend
             |                     |
      React + TypeScript     Node + Express
             |                     |
      Zustand + Axios       Controllers + Routes
             |                     |
             +-------- API --------+
                        |
                  MongoDB Atlas
                        |
          +-------------+-------------+
          |             |             |
        Users        Careers      Resources
                        |
                  External APIs
                        |
             +----------+----------+
             |                     |
        Gemini API            YouTube API
```

---

# Project Structure

```text
pathseeker/
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar
│   │   │   └── Footer
│   │   │
│   │   └── ui/
│   │       ├── Chatbot
│   │       ├── Modals
│   │       └── Toasts
│   │
│   ├── pages/
│   │   ├── public/
│   │   │   ├── Landing
│   │   │   ├── Login
│   │   │   ├── Register
│   │   │   ├── About
│   │   │   └── Contact
│   │   │
│   │   ├── user/
│   │   │   ├── Dashboard
│   │   │   ├── Quiz
│   │   │   ├── Careers
│   │   │   ├── Resources
│   │   │   └── ...
│   │   │
│   │   └── admin/
│   │       └── Admin Panel
│   │
│   ├── services/
│   │   └── API Services
│   │
│   ├── stores/
│   │   └── Zustand Stores
│   │
│   └── utils/
│       ├── Helper Functions
│       └── PDF Generator
│
├── server/
│   └── src/
│       ├── config/
│       │   └── MongoDB Connection
│       │
│       ├── controllers/
│       │   ├── Auth
│       │   ├── Careers
│       │   ├── Resources
│       │   └── ...
│       │
│       ├── models/
│       │   └── Mongoose Schemas
│       │
│       ├── routes/
│       │   └── API Routes
│       │
│       └── utils/
│           ├── Email Sender
│           └── OTP Generator
│
├── public/
├── index.html
├── vite.config.ts
└── package.json
```

---

# Getting Started

## Prerequisites

Before running the project locally, make sure you have:

* Node.js 18+
* npm 9+
* MongoDB Atlas or a local MongoDB instance
* Gmail account with an App Password
* Google Gemini API access

---

## Clone the Repository

```bash
git clone https://github.com/muhammadezaananjum15/path-seeker.git

cd path-seeker
```

---

## Install Dependencies

Install the frontend dependencies:

```bash
npm install
```

Then install the backend dependencies:

```bash
cd server
npm install
cd ..
```

---

## Environment Configuration

Create a `.env` file inside the `server` directory and add the required environment variables.

The project uses environment variables for database access, authentication, email services, and external APIs.

Keep these values private and do not commit them to GitHub.

---

# Run Locally

PathSeeker requires both the frontend and backend to run.

## Start the Backend

```bash
cd server
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

## Start the Frontend

Open another terminal and run:

```bash
npm run dev
```

The frontend will run on:

```text
http://localhost:5173
```

During development, Vite proxies API requests to the Express backend.

---

# Deployment

PathSeeker is deployed using three main services.

| Service  | Platform      | Purpose              |
| -------- | ------------- | -------------------- |
| Frontend | Vercel        | React application    |
| Backend  | Railway       | Express API          |
| Database | MongoDB Atlas | Application database |

---

## Backend Deployment

The backend is deployed on Railway.

General deployment process:

1. Push the project to GitHub.
2. Create a Railway project.
3. Connect the GitHub repository.
4. Configure the backend service.
5. Add the required environment variables.
6. Set the production environment.
7. Deploy the service.

Railway can automatically redeploy the backend when changes are pushed to the connected repository.

---

## Frontend Deployment

The frontend is deployed on Vercel.

General deployment process:

1. Import the GitHub repository into Vercel.
2. Configure the project.
3. Add the backend API URL as an environment variable.
4. Build and deploy the application.

Vercel can automatically redeploy the frontend when new changes are pushed.

---

## Database

PathSeeker uses **MongoDB Atlas** as its production database.

The backend connects to MongoDB through the configured database connection string.

For production deployments, make sure the database access rules allow the deployed backend to connect while keeping the database properly secured.

---

# Authentication Flow

PathSeeker uses OTP verification and JWT authentication.

```text
User
  |
  v
Registration
  |
  v
OTP Verification
  |
  v
Account Verified
  |
  v
Login
  |
  v
JWT Authentication
  |
  v
Protected Routes
  |
  v
Authenticated User
```

The application uses access and refresh tokens to manage authenticated sessions.

---

# Backend Structure

The backend follows a controller, model, and route-based structure.

```text
Request
   |
   v
Route
   |
   v
Controller
   |
   v
Model
   |
   v
MongoDB
```

This keeps the backend logic separated into different responsibilities and makes the project easier to maintain.

---

# Security

Sensitive information is not stored directly in the source code.

The following should always remain private:

* MongoDB credentials
* JWT secrets
* API keys
* Gmail App Passwords
* Other service credentials

All sensitive configuration should be stored using environment variables.

If a secret is accidentally pushed to a public repository, it should be revoked and replaced immediately.

---

# Common Issues

## MongoDB Connection Problems

If users or other data are not appearing in MongoDB Atlas, check:

* The MongoDB connection string
* Database username and password
* Database permissions
* MongoDB Atlas Network Access
* Railway environment variables
* Railway deployment logs

Remember that a local `.env` file is not automatically available on Railway.

Production environment variables must be configured inside Railway.

---

## OTP Email Problems

If OTP emails are not being delivered, check:

* Gmail account configuration
* Gmail App Password
* SMTP settings
* Railway environment variables
* Backend logs

The application can also provide the OTP through the API response during testing when email delivery is not configured.

---

## CORS Problems

If the frontend shows a CORS error, make sure the backend is configured to accept requests from the deployed Vercel frontend.

The frontend API URL should also point to the correct Railway backend.

---

## Railway 405 Error

A `405 Method Not Allowed` response can occur when the backend is not being started correctly.

Check:

* Railway service configuration
* Backend start command
* Deployment logs
* `Procfile`
* `nixpacks.toml`
* Backend directory configuration

---

# Development Approach

PathSeeker was built with a focus on keeping the application modular and easy to extend.

The frontend is divided into reusable components, pages, services, stores, and utilities.

The backend separates routes, controllers, models, configuration, and utility functions.

This structure makes it easier to add new career data, resources, APIs, authentication features, and other functionality without changing the entire application.

---

# Future Improvements

Some areas that can be expanded in future versions include:

* More personalized career recommendations
* Additional career categories
* More learning resources
* Improved AI recommendations
* Advanced user dashboards
* Progress tracking
* Career skill assessments
* More detailed career roadmaps

---

# Contributing

Contributions are welcome.

To contribute:

```text
1. Fork the repository
2. Create a new branch
3. Make your changes
4. Test the project
5. Commit your changes
6. Push your branch
7. Open a Pull Request
```

For larger changes, opening an issue first is recommended so the idea can be discussed before implementation.

---

# License

This project is licensed under the **MIT License**.

---

# Author

**Muhammad Ezaan Anjum**

Web Developer

[GitHub](https://github.com/muhammadezaananjum15)
[LinkedIn](https://linkedin.com/in/muhammad-ezaan-anjum)

---

# Project Goal

PathSeeker was created around a simple problem: career information is often scattered across different platforms.

One website might have career information, another might have learning resources, another might have videos, and users still have to figure out what to do next.

PathSeeker brings these pieces together into one platform so users can explore careers, understand the skills involved, find useful resources, and get AI-powered guidance along the way.

**Built to make career exploration more structured, practical, and accessible.**

---

## Support

If you find the project useful or interesting, consider giving the repository a star on GitHub.

Feedback, suggestions, and contributions are welcome.
