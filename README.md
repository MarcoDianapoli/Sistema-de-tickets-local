<div align="center">
  <h1>🚀 ProTickets - Real-Time Support System</h1>
  <p>A full-stack, real-time Help Desk ticketing system built with React, Node.js, and Socket.IO.</p>
</div>

## 📖 Overview

ProTickets is a modern, responsive, and real-time IT Support Ticketing System designed to streamline communication between end-users and IT administrators. It features instant bidirectional communication using WebSockets, allowing for real-time chat, instant status updates, and live notifications without requiring page refreshes.

This project was built from the ground up to demonstrate full-stack architecture, database design, and real-time event handling.

## ✨ Key Features

- **⚡ Real-Time Chat & Updates:** Bi-directional communication using `Socket.IO`. Messages, ticket assignments, and status changes are reflected instantly across all connected clients.
- **📊 Business Intelligence Dashboard:** A dedicated Admin panel featuring advanced Chart.js visualizations to track KPIs such as technician workload, ticket volume by area, resolution times (SLA), and historical trends.
- **🔔 Interactive Notifications:** Web Audio API and HTML5 Audio integration for instant auditory feedback on new tickets and incoming messages.
- **🔐 Role-Based Access Control:** Distinct views and permissions for Users (creating and tracking their tickets) and Administrators (managing, assigning, and resolving tickets).
- **🎨 Modern UI/UX:** A sleek, glassmorphism-inspired interface with responsive design, dynamic color coding for statuses, and micro-animations for an engaging user experience.

## 🛠️ Tech Stack

### Frontend
- **React.js (Vite)** - Fast, modern component-based UI.
- **Chart.js & React-Chartjs-2** - For rendering the BI data visualizations.
- **Lucide React** - Clean and modern SVG iconography.
- **Date-fns** - For robust date parsing and formatting.

### Backend
- **Node.js & Express** - Robust RESTful API architecture.
- **Socket.IO** - WebSockets for real-time room-based communication.
- **MySQL2** - Relational database management with connection pooling.
- **Dotenv** - Environment variable management for security.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MySQL Server (v8+)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/protickets.git
   cd protickets
   ```

2. **Database Setup:**
   - Create a MySQL database named `ticketspro`.
   - Import the database schema from `server/database/init.sql` (if provided, or create the required tables).

3. **Backend Setup:**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env with your MySQL credentials
   npm install
   npm start
   ```

4. **Frontend Setup:**
   ```bash
   cd client
   npm install
   npm run dev
   ```

5. **Access the App:**
   Open your browser and navigate to `http://localhost:5173`.

## 📂 Project Structure
- `/client`: React frontend, Context API for state management, CSS styling, and socket listeners.
- `/server`: Express backend, REST controllers, Socket.io event handlers, and database connection pooling.

## 💡 What I Learned
During the development of this project, I deepened my understanding of:
- **WebSocket Architecture:** Managing isolated socket "rooms" to broadcast chat messages only to the relevant users looking at a specific ticket.
- **Complex SQL Queries:** Writing advanced aggregations (JOINs, GROUP BY, Date arithmetic) to feed data to the BI Dashboard charts.
- **State Management:** Seamlessly merging REST API data with real-time WebSocket payloads inside React's lifecycle hooks.

---
*Created by [Your Name](https://github.com/yourusername) as part of my Full-Stack Developer Portfolio.*
