# ProTickets — Real-Time IT Support System

A full-stack Help Desk ticketing system built with React, TypeScript, Node.js, Express, MySQL and Socket.IO.

ProTickets provides real-time communication between users and IT administrators through WebSockets. It supports ticket creation, assignment, status tracking, comments, notifications and administrative reporting without requiring manual page refreshes.

---

## Overview

ProTickets was developed to streamline internal IT support workflows and improve communication between end users and support personnel.

The platform combines a REST API with Socket.IO events to provide immediate updates when:

- A ticket is created
- A technician is assigned
- A ticket status changes
- A new comment is added
- A notification is generated

The project demonstrates full-stack development, relational database design, role-based permissions and real-time event handling.

---

## Key Features

### Real-Time Communication

Socket.IO provides bidirectional communication between the client and server.

Comments, ticket assignments, status changes and notifications are reflected immediately across connected clients.

### Administrative Dashboard

The administrator dashboard uses Chart.js to visualize operational information such as:

- Ticket volume
- Tickets by department or area
- Technician workload
- Ticket status distribution
- Resolution-time trends
- Historical activity

### Role-Based Access Control

The application provides different interfaces and permissions depending on the user role.

**Users can:**

- Create support tickets
- View submitted tickets
- Add comments
- Track ticket status
- Receive notifications

**Administrators can:**

- View and manage all tickets
- Assign technicians
- Update ticket priorities and statuses
- Respond to users
- Access reports and dashboards

### Interactive Notifications

The application uses the Web Audio API and HTML5 Audio to provide audible notifications when new tickets or messages are received.

### Responsive User Interface

The frontend includes:

- Responsive layouts
- Status-based visual indicators
- Interactive components
- Dashboard charts
- Consistent navigation
- Lightweight animations

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Chart.js
- React Chart.js 2
- Lucide React
- date-fns
- Socket.IO Client

### Backend

- Node.js
- Express
- Socket.IO
- MySQL2
- dotenv
- REST APIs

### Database

- MySQL
- Relational database design
- SQL joins and aggregations
- Connection pooling

---

## Architecture

The project combines traditional REST requests with real-time WebSocket communication.

```text
React Client
├── REST API requests
├── Socket.IO connection
├── User interface
├── Authentication state
└── Dashboard visualizations
        │
        ▼
Node.js and Express Server
├── REST controllers
├── Authentication and authorization
├── Socket.IO event handlers
├── Business logic
└── MySQL connection pool
        │
        ▼
MySQL Database
├── Users
├── Tickets
├── Comments
├── Assignments
└── Notifications
```

---

## Getting Started

### Prerequisites

Before installing the project, make sure you have:

- Node.js 16 or newer
- npm
- MySQL Server 8 or newer
- Git

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/MarcoDianapoli/Sistema-de-tickets-local.git
cd Sistema-de-tickets-local
```

### 2. Configure the database

Create a MySQL database:

```sql
CREATE DATABASE ticketspro;
```

Import the project database schema:

```bash
mysql -u root -p ticketspro < server/database/init.sql
```

> Confirm that `server/database/init.sql` exists before publishing these instructions.

### 3. Configure the backend

```bash
cd server
cp .env.example .env
npm install
```

Edit the `.env` file with your local database configuration:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ticketspro

CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm start
```

For development mode, use:

```bash
npm run dev
```

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

### 5. Open the application

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:3000
```

---

## Project Structure

```text
Sistema-de-tickets-local/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── hooks/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── database/
│   ├── socket/
│   └── package.json
│
├── README.md
└── .gitignore
```

> Update this section if the actual folder names are different.

---

## Environment Variables

Sensitive information must not be committed to the repository.

Create a `.env` file locally using `.env.example` as a template.

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=ticketspro
CLIENT_URL=http://localhost:5173
```

The `.env` file must be included in `.gitignore`.

---

## What I Learned

During this project, I strengthened my understanding of:

### WebSocket Architecture

Managing Socket.IO rooms and broadcasting events only to users connected to the relevant ticket or workflow.

### Full-Stack State Synchronization

Combining REST API responses with real-time WebSocket events inside React components and lifecycle hooks.

### SQL Queries and Reporting

Using joins, grouping, filtering and date-based calculations to generate information for dashboard visualizations.

### Role-Based Permissions

Implementing separate workflows and permissions for regular users and administrators.

### Deployment-Oriented Configuration

Using environment variables to separate application configuration from source code and avoid exposing credentials.

---

## Security Considerations

- Database credentials are stored in environment variables.
- The `.env` file is excluded from version control.
- User permissions are validated on the backend.
- Database queries should use parameterized statements.
- Production deployments should use HTTPS.
- Default passwords should be changed before deployment.

---

## Future Improvements

- Add automated tests
- Add password recovery
- Add email notifications
- Add ticket attachments
- Add audit logs
- Add Docker support
- Add CI/CD workflows
- Improve accessibility
- Add production deployment documentation

---

## Author

Developed by **Axel Marco Antonio López Plascencia**.

- GitHub: [MarcoDianapoli](https://github.com/MarcoDianapoli)
- LinkedIn: [Axel Marco Antonio López Plascencia](https://www.linkedin.com/in/axellopez-130221-p)
- Email: [plzaxel13@gmail.com](mailto:plzaxel13@gmail.com)

---

## Project Status

This project is under active development and is part of my professional software development portfolio.
