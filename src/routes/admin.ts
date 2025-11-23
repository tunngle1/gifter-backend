import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { Room, User, RoomMember, SecretSantaGame, Admin } from '../models';
import { Op } from 'sequelize';

const router = Router();

// Проверка, является ли пользователь админом
router.get('/check', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const admin = await Admin.findOne({
            where: { telegramId: req.user!.telegramId },
        });

        res.json({ isAdmin: !!admin });
    } catch (error) {
        console.error('Check admin error:', error);
        res.status(500).json({ error: 'Ошибка проверки прав' });
    }
});

// Получение списка всех комнат
router.get('/rooms', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

        const { count, rows: rooms } = await Room.findAndCountAll({
            limit: parseInt(limit as string),
            offset,
            include: [
                {
                    model: User,
                    as: 'owner',
                    attributes: ['id', 'username', 'firstName', 'lastName'],
                },
            ],
            order: [['createdAt', 'DESC']],
        });

        // Получаем количество участников для каждой комнаты
        const roomsWithMembers = await Promise.all(
            rooms.map(async (room) => {
                const memberCount = await RoomMember.count({ where: { roomId: room.id } });
                const eventCount = await room.$count('events');
                const santaGameCount = await room.$count('santaGames');

                return {
                    id: room.id,
                    roomCode: room.roomCode,
                    name: room.name,
                    owner: room.get('owner'),
                    memberCount,
                    eventCount,
                    santaGameCount,
                    createdAt: room.createdAt,
                };
            })
        );

        res.json({
            rooms: roomsWithMembers,
            total: count,
            page: parseInt(page as string),
            totalPages: Math.ceil(count / parseInt(limit as string)),
        });
    } catch (error) {
        console.error('Get admin rooms error:', error);
        res.status(500).json({ error: 'Ошибка получения комнат' });
    }
});

// Получение списка всех пользователей
router.get('/users', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

        const { count, rows: users } = await User.findAndCountAll({
            limit: parseInt(limit as string),
            offset,
            attributes: ['id', 'telegramId', 'username', 'firstName', 'lastName', 'birthday', 'createdAt'],
            order: [['createdAt', 'DESC']],
        });

        // Получаем количество комнат для каждого пользователя
        const usersWithRooms = await Promise.all(
            users.map(async (user) => {
                const roomCount = await RoomMember.count({ where: { userId: user.id } });
                const wishlistCount = await user.$count('wishlistItems');

                return {
                    ...user.toJSON(),
                    roomCount,
                    wishlistCount,
                };
            })
        );

        res.json({
            users: usersWithRooms,
            total: count,
            page: parseInt(page as string),
            totalPages: Math.ceil(count / parseInt(limit as string)),
        });
    } catch (error) {
        console.error('Get admin users error:', error);
        res.status(500).json({ error: 'Ошибка получения пользователей' });
    }
});

// Получение статистики
router.get('/stats', authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
        const totalRooms = await Room.count();
        const totalUsers = await User.count();
        const totalSantaGames = await SecretSantaGame.count();
        const activeSantaGames = await SecretSantaGame.count({ where: { status: 'ACTIVE' } });

        // Статистика за последние 7 дней
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const newRoomsThisWeek = await Room.count({
            where: { createdAt: { [Op.gte]: weekAgo } },
        });

        const newUsersThisWeek = await User.count({
            where: { createdAt: { [Op.gte]: weekAgo } },
        });

        res.json({
            totalRooms,
            totalUsers,
            totalSantaGames,
            activeSantaGames,
            newRoomsThisWeek,
            newUsersThisWeek,
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ error: 'Ошибка получения статистики' });
    }
});

export default router;
