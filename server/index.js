import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import statsRoutes from './routes/stats.js';
import userRoutes from './routes/users.js';
import categoryRoutes from './routes/categorias.js';
import prioridadesRoutes from './routes/prioridades.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

/**
 * Socket.IO Configuration
 * Enables real-time bidirectional event-based communication.
 */
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Note: Configure exact domain in production
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Express Middleware Setup
app.use(cors());
app.use(express.json());

/**
 * Dependency Injection Middleware
 * Attaches the Socket.IO instance to the request object
 * allowing routes to emit events (e.g. notify clients on ticket updates).
 */
app.use((req, res, next) => {
  req.io = io;
  next();
});

// RESTful API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/prioridades', prioridadesRoutes);

/**
 * Socket.IO Connection Handler
 * Manages client connections, disconnections, and dynamic room assignments
 * for granular real-time updates (e.g. per-ticket chat rooms).
 */
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);
  
  // Join a specific ticket room to receive isolated chat updates
  socket.on('join_ticket', (ticketId) => {
    socket.join(`ticket_${ticketId}`);
  });

  // Leave ticket room to stop receiving updates
  socket.on('leave_ticket', (ticketId) => {
    socket.leave(`ticket_${ticketId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 4000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
