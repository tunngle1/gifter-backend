import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize from './config/database';
import './models'; // Инициализация моделей и связей

import authRoutes from './routes/auth';
import roomsRoutes from './routes/rooms';
import wishlistRoutes from './routes/wishlist';
import eventsRoutes from './routes/events';
import santaRoutes from './routes/santa';
import profileRoutes from './routes/profile';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/rooms', eventsRoutes); // /api/rooms/:roomCode/events
app.use('/api', santaRoutes); // /api/rooms/:roomCode/santa и /api/santa/:gameId/*
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Подключение к БД и запуск сервера
async function start() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully');

        // Синхронизация моделей (только для разработки!)
        if (process.env.NODE_ENV === 'development') {
            await sequelize.sync({ alter: false });
            console.log('✅ Database models synchronized');
        }

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ Unable to start server:', error);
        process.exit(1);
    }
}

start();
