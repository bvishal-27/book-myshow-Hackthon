# 🎟️ Seat Booking System (Backend)

A secure and transaction-safe seat booking system built using Node.js, Express, and PostgreSQL.
This project demonstrates real-world backend concepts like authentication, concurrency control, and database transactions.

---

## 🚀 Features

* 🔐 User Authentication (JWT)
* 🔑 Secure password hashing (bcrypt)
* 💺 Seat booking system
* 🔒 Prevents double booking (row locking)
* ⚡ Transaction-safe operations
* 🌐 REST API design

---

## 🏗️ Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL
* **Authentication:** JSON Web Token (JWT)
* **Security:** bcrypt
* **Others:** CORS

---

## 📂 Project Structure

```
project/
│── index.mjs        # Main server file
│── package.json
│── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

```
git clone <your-repo-url>
cd <project-folder>
```

### 2️⃣ Install dependencies

```
npm install
```

### 3️⃣ Setup PostgreSQL Database

Create database:

```sql
CREATE DATABASE sql_class_2_db;
```

Create tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255)
);

CREATE TABLE seats (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    isbooked INT DEFAULT 0
);
```

Insert seats:

```sql
INSERT INTO seats (isbooked)
SELECT 0 FROM generate_series(1, 20);
```

---

### 4️⃣ Run the server

```
node index.mjs
```

Server runs on:

```
http://localhost:8080
```

---

## 🔐 Authentication Flow

### Register

```
POST /register
```

Body:

```json
{
  "name": "Vishal",
  "email": "vishal@test.com",
  "password": "1234"
}
```

---

### Login

```
POST /login
```

Response:

```json
{
  "token": "JWT_TOKEN"
}
```

---

## 🔑 Authorization

For protected routes, send header:

```
Authorization: Bearer <token>
```

---

## 💺 Seat Booking API

### Get all seats

```
GET /seats
```

---

### Book a seat (Protected)

```
PUT /book/:id
```

Example:

```
PUT /book/1
```

Headers:

```
Authorization: Bearer <token>
```

---

## 🔒 How Double Booking is Prevented

* Uses **database transactions**
* Uses **row-level locking (`FOR UPDATE`)**
* Ensures only one user can book a seat at a time

---

## 🧠 Key Concepts Used

* Parameterized Queries (SQL Injection prevention)
* Transactions (BEGIN / COMMIT / ROLLBACK)
* Row Locking (`FOR UPDATE`)
* JWT Authentication
* Middleware in Express

---

## 🧪 Testing (Postman)

1. Register a user
2. Login and get token
3. Call:

```
PUT /book/1
```

with Authorization header

---

## 📊 Seat Status

| Value | Meaning   |
| ----- | --------- |
| 0     | Available |
| 1     | Booked    |

---

## 🚀 Future Improvements

* 🎨 React frontend (seat layout UI)
* ⚡ Real-time updates (WebSockets)
* 💳 Payment integration
* 🧠 Better DB design (use user_id instead of name)
* 🌍 Deployment (Render / Railway)

---

## 🏁 Conclusion

This project is a mini version of real-world booking systems like:

* 🎬 Movie booking platforms
* ✈️ Flight reservation systems
* 🚆 Railway booking systems

It demonstrates production-level backend concepts including concurrency handling and secure authentication.

---

## 👨‍💻 Author

Designed and crafted with ❤️ by Vishal

---
