import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { Event, Room, User, RoomMember } from '../models';
import { Op } from 'sequelize';

const router = Router();

// Получение списка событий комнаты
router.get('/:roomCode/events', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;

        const room = await Room.findOne({ where: { roomCode } });

        if (!room) {
            return res.status(404).json({ error: 'Комната не найдена' });
        }

        // Проверяем членство
        const isMember = await RoomMember.findOne({
            where: { roomId: room.id, userId: req.user!.id },
        });

        if (!isMember) {
            return res.status(403).json({ error: 'Вы не состоите в этой комнате' });
        }

        const events = await Event.findAll({
            where: { roomId: room.id },
            include: [
                {
                    model: User,
                    as: 'forUser',
                    attributes: ['id', 'username', 'firstName', 'lastName'],
                },
            ],
            order: [['date', 'ASC']],
        });

        res.json({ events });
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({ error: 'Ошибка получения событий' });
    }
});

// Создание события
router.post('/:roomCode/events', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { forUserId, title, type, date, description } = req.body;

        if (!title || !date) {
            return res.status(400).json({ error: 'Название и дата обязательны' });
        }

        const room = await Room.findOne({ where: { roomCode } });

        if (!room) {
            return res.status(404).json({ error: 'Комната не найдена' });
        }

        const isMember = await RoomMember.findOne({
            where: { roomId: room.id, userId: req.user!.id },
        });

        if (!isMember) {
            return res.status(403).json({ error: 'Вы не состоите в этой комнате' });
        }

        const event = await Event.create({
            roomId: room.id,
            forUserId: forUserId || null,
            title,
            type: type || 'OTHER',
            date,
            description,
        });

        res.json({ event });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ error: 'Ошибка создания события' });
    }
});

// Получение деталей события
router.get('/events/:eventId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { eventId } = req.params;

        const event = await Event.findByPk(parseInt(eventId), {
            include: [
                {
                    model: User,
                    as: 'forUser',
                    attributes: ['id', 'username', 'firstName', 'lastName', 'birthday'],
                },
                {
                    model: Room,
                    as: 'room',
                    attributes: ['id', 'roomCode', 'name'],
                },
            ],
        });

        if (!event) {
            return res.status(404).json({ error: 'Событие не найдено' });
        }

        res.json({ event });
    } catch (error) {
        console.error('Get event error:', error);
        res.status(500).json({ error: 'Ошибка получения события' });
    }
});

// Редактирование события
router.put('/events/:eventId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { eventId } = req.params;
        const { title, type, date, description } = req.body;

        const event = await Event.findByPk(parseInt(eventId));

        if (!event) {
            return res.status(404).json({ error: 'Событие не найдено' });
        }

        if (title) event.title = title;
        if (type) event.type = type;
        if (date) event.date = date;
        if (description !== undefined) event.description = description;

        await event.save();

        res.json({ event });
    } catch (error) {
        console.error('Update event error:', error);
        res.status(500).json({ error: 'Ошибка редактирования события' });
    }
});

// Удаление события
router.delete('/events/:eventId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { eventId } = req.params;

        const event = await Event.findByPk(parseInt(eventId));

        if (!event) {
            return res.status(404).json({ error: 'Событие не найдено' });
        }

        await event.destroy();

        res.json({ message: 'Событие удалено' });
    } catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({ error: 'Ошибка удаления события' });
    }
});

export default router;
