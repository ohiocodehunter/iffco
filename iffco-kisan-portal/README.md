# CHIPCO Kisan Portal System

A full-stack web application designed for Farmers to manage their profiles, request soil tests, and receive automated fertilizer and crop recommendations based on lab reports. Built as an internship project.

## Tech Stack
* **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6), Fetch API
* **Backend**: Node.js, Express.js
* **Database**: MongoDB (Mongoose)
* **Auth**: JWT & bcrypt

## Features
* Farmer Registration & Login (Mobile Number based)
* Farmer Dashboard (View Profile, Pending Samples, and Reports)
* Request Soil Test (Farmer can request a soil sample collection)
* Admin Dashboard (View all farmers, samples, and generate reports)
* Enter Lab Results (Admin inputs N, P, K, pH, etc.)
* Automated Recommendation Engine (Suggests Fertilizers and Crops based on soil data)
* PDF Report Generation (jsPDF)

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder (you can copy from `.env.example`) and set your MongoDB URI:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/chipco-kisan
   JWT_SECRET=supersecretjwtkey_for_chipco_portal
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open the `frontend` folder in VS Code or your preferred editor.
2. Use **Live Server** extension to open `index.html`.
3. Alternatively, you can just double click `index.html` to open it in your browser (Note: Some Fetch API features work best via a local server like Live Server due to CORS).
4. The frontend is configured to point to `http://localhost:5000/api` by default. (See `js/utils.js`).

### 3. How to create an Admin User
1. Register a new user via the Frontend UI (`register.html`).
2. Open your MongoDB GUI (like MongoDB Compass) or Mongo shell.
3. Connect to your database (`chipco-kisan`).
4. Find the newly registered user in the `users` collection.
5. Change their `role` field from `"farmer"` to `"admin"`.
6. Log in with that mobile number on the frontend, and you will be redirected to the Admin Dashboard.

## Folder Structure
- `/backend`: Node.js API, Mongoose Models, Controllers, Routes.
- `/frontend`: Static HTML, CSS, JS. Contains `dashboard.css`, `style.css` and vanilla js logic for API integration.
