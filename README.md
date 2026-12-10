# 🌸 SakhiCare – Women's Wellness & PCOS Tracking Platform

> A full-stack web application designed to simplify menstrual cycle tracking, symptom monitoring, and women's wellness management.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Java](https://img.shields.io/badge/Java-Backend-orange)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql)
![Maven](https://img.shields.io/badge/Maven-Build_Tool-red)
![REST API](https://img.shields.io/badge/REST-API-green)

## 📌 Project Overview

SakhiCare is a women's wellness platform that provides a centralized space for tracking menstrual cycles, recording symptoms, reviewing health information, and accessing self-care resources.

The application combines a React-based user interface with a Core Java backend and MySQL database to provide an interactive wellness tracking experience.

## 🎯 Problem Statement

Maintaining menstrual cycle records manually can make it difficult to identify patterns, remember previous cycle dates, and monitor symptoms.

SakhiCare addresses this problem by providing a digital platform for recording cycle information, calculating historical cycle statistics, and accessing wellness-related resources.

## ✨ Key Features

### User Authentication
- User registration and login
- Protected frontend routes
- User-specific cycle record retrieval

### Personalized Dashboard
- Overview of recorded menstrual cycle information
- Interactive calendar visualization
- Cycle statistics

### Menstrual Cycle Tracker
- Record period start and end dates
- Track bleeding levels and pain levels
- Add personal notes
- View and delete previous cycle records
- Calculate cycle length and average cycle length

### Symptom Diary
- Record daily symptoms
- Monitor mood, sleep, and energy levels
- Add personal health notes

### Self-Care & Wellness
- Wellness-related information
- Home remedy resources
- Educational YouTube video links

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML5, CSS3, JavaScript |
| Backend | Core Java, HttpServer, HttpHandler |
| Database | MySQL |
| Database Connectivity | JDBC |
| API Development | REST-style APIs, HTTP, JSON |
| JSON Processing | Jackson |
| Build Tools | Maven, Vite |
| Development Tools | VS Code, Postman |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[React Frontend] <-->|HTTP Requests and JSON| B[Java HTTP Server]
    B --> C[Request Handlers]
    C --> D[Service Layer - Authentication]
    C --> E[Data Access Objects]
    D --> E
    E <-->|JDBC| F[(MySQL Database)]
```

The application follows a layered architecture that separates user interface, request handling, authentication logic, and database operations.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user credentials |
| GET | `/api/cycle-records?userId=1` | Retrieve cycle records |
| POST | `/api/cycle-records` | Create a cycle record |
| DELETE | `/api/cycle-records/{id}?userId=1` | Delete a cycle record |

The frontend communicates with the backend using the JavaScript Fetch API. Jackson handles JSON serialization and deserialization, while JDBC performs database operations.

## 📊 Cycle Calculation Logic

### Cycle Length

Cycle length is calculated as the number of days between two consecutive period start dates.

**Cycle Length = Current Start Date − Previous Start Date**

### Average Cycle Length

The average cycle length is calculated using historical cycle intervals.

**Average Cycle Length = Sum of Cycle Lengths / Number of Intervals**

Example:

| Cycle | Length |
|---|---|
| Cycle 1 | 28 days |
| Cycle 2 | 30 days |
| Cycle 3 | 32 days |
| Average | 30 days |

## 📂 Project Structure

```text
SakhiCare/
│
├── backend/
│   ├── src/main/java/com/sakhicare/
│   │   ├── config/
│   │   ├── dao/
│   │   ├── model/
│   │   ├── server/
│   │   ├── services/
│   │   └── Main.java
│   └── pom.xml
│
├── src/
│   ├── assets/
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── CycleTracker.jsx
│   │   ├── HealthHistory.jsx
│   │   ├── SymptomDiary.jsx
│   │   └── SelfCare.jsx
│   ├── services/
│   ├── ProtectedRoute.jsx
│   └── App.jsx
│
├── public/
├── package.json
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Java JDK
- Apache Maven
- Node.js and npm
- MySQL Server

### 1. Clone the Repository

```bash
git clone https://github.com/Sanskrutik13/SakhiCare.git
cd SakhiCare
```

### 2. Configure the Database

Create a MySQL database named:

```sql
CREATE DATABASE sakhicare_db;
```

Configure the required database tables and set the database password using the `SAKHICARE_DB_PASSWORD` environment variable.

### 3. Start the Backend

Navigate to the backend directory, install Maven dependencies, and execute the `Main.java` class.

Backend URL:

http://localhost:8080

### 4. Start the Frontend

From the project root directory:

```bash
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 💡 Technical Concepts Implemented

- Object-Oriented Programming (OOP)
- REST API development
- HTTP request and response handling
- Frontend-backend integration
- JDBC database connectivity
- DAO and Service Layer architecture
- JSON serialization and deserialization
- Exception handling
- Input validation
- React Hooks and state management
- Authentication and protected frontend routes

## 🔮 Future Enhancements

- Server-side authentication and authorization
- Persistent symptom tracking
- Enhanced menstrual cycle prediction
- Personalized wellness insights
- Cloud deployment

## ⚠️ Disclaimer

SakhiCare is an educational wellness tracking application. It is not intended to provide medical diagnosis, treatment, or replace professional medical advice.

## 👩‍💻 Developer

**Sanskruti Karnuk**

Final-Year Electronics and Telecommunication Engineering Student | Aspiring Software Developer

- [GitHub](https://github.com/Sanskrutik13)
- [LinkedIn](https://www.linkedin.com/in/sanskruti-karnuk-b1a252288/)

---

⭐ If you find this project interesting, consider giving the repository a star!
