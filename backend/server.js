import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import specificationRoutes from './routes/specification.routes.js';
import endpointRoutes from './routes/endpoint.routes.js';
import endpointConfigurationRoutes from './routes/endpointConfiguration.routes.js';
import projectVariablesRoutes from './routes/projectVariables.routes.js';
import monitoringRoutes from './routes/monitoring.routes.js';
import bulkEndpointOperationsRoutes from './routes/bulkEndpointOperations.routes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { startScheduler } from './services/scheduler.service.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '6mb' }));
app.use(express.urlencoded({ extended: true, limit: '6mb' }));
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', specificationRoutes);
app.use('/api/endpoints', endpointRoutes);
app.use('/api/endpoints', endpointConfigurationRoutes);
app.use('/api/variables', projectVariablesRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/bulk', bulkEndpointOperationsRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Database connection then start HTTP server + monitoring scheduler
connectDB().then(() => {
  startServer();
  startScheduler();
}).catch((err) => {
  console.error('Failed to connect to database:', err.message);
  process.exit(1);
});

const PORT = Number(process.env.PORT || 5000);

const startServer = (port = PORT) => {
  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const fallbackPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying ${fallbackPort} instead.`);
      startServer(fallbackPort);
      return;
    }

    console.error(error);
    process.exit(1);
  });
};
