# Expense Tracker - Selego Technical Assessment
A full-stack expense tracker application built with React, Node.js, Express, and MongoDB.

## Features
 Create and manage expense categories

 Add expenses with amounts and descriptions

 View total spending by category

 Delete expenses and categories

 Real-time budget alerts when expenses exceed $1000

 Email notifications via Brevo (Sendinblue)

 Responsive React frontend

 MongoDB Atlas cloud database

## Tech Stack
 - **Frontend:** React 18, Axios, CSS

 - **Backend:** Node.js, Express, Mongoose

 - **Database:** MongoDB Atlas

 - **Email Service:** Brevo (Sendinblue)

 - **Deployment:** Local development

## Installation & Setup

#### Prerequisites

- **Node.js** (v14 or higher)

- **MongoDB Atlas account** (free)

- **Brevo account** (free tier)

### Install Dependencies 

<pre>
#Install root dependencies (for running both servers)
npm install

#Install backend dependencies
cd backend
npm install

#Install frontend dependencies
cd ../frontend
npm install
</pre>

### Environment Configuration 

**Create `backend/.env` file based on the `backend/.env.example` provided** 


### Run the Application 

<pre>
 #Terminal 1 - Backend
 cd backend 
 npm run dev 

 #Terminal 2 - Frontend 
 cd frontend 
 npm start 
</pre>

**The application will be available at:**

- Frontend: http://localhost:3000

- Backend API: http://localhost:5000

### Email Service Setup 

**1. Create Brevo Account**

- Go to https://www.brevo.com/

- Sign up for free account

- Verify your email address

**2. Get API Key**

- Go to SMTP & API → API Keys

- Generate new API key named "Expense Tracker"

- Copy the API key to your .env file

**3. Verify Sender Email**

- Go to Configuration → Senders & IP

- Create new sender with your email address

- Verify the sender via email confirmation

### Architecture
- **Separate Collections:** Categories and Expenses stored in separate MongoDB collections with references

- **RESTful API:** Clean API design following REST principles

- **React Hooks:** Functional components with useState and useEffect

- **In-Memory Fallback:** Server works without MongoDB for initial testing

### Time Spent
- **Backend Development:** 3.5 hours

- **Frontend Development:** 1 hour

- **Testing & Debugging:** 30 minutes

- **Documentation:** 30 minutes

- **Total:** ~5.5 hours

## Challanges & Solutions 

### 1. Email Service Configuration
- **Challenge:** Emails showing as "sent" but not delivered
- **Solution:**
    - Used verified sender email instead of fake noreply address

    - Implemented detailed error logging for troubleshooting

    - Added fallback to console logging when email fails

### 2. Budget Alert Timing
- **Challenge:** When to check and trigger budget alerts
- **Solution:** Check total expenses after every new expense creation

