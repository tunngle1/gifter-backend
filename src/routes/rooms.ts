import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import * as roomService from '../services/roomService';
import { generateInviteLink } from '../services/inviteService';
import { RoomMember } from '../models';

const router = Router();

// Создание комнаты
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { name, password } = req.body;

        if (!name || !password) {
            return res.status(400).json({ error: 'Название и пароль обязательны' });
        }

        if (password.length < 4) {
            return res.status(400).json({ error: 'Пароль должен быть не менее 4 символов' });
        }

        const room = await roomService.createRoom(name, password, req.user!.id);

        res.json({
            room: {
                id: room.id,
                roomCode: room.roomCode,
                name: room.name,
                ownerId: room.ownerId,
            },
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({ error: 'Ошибка создания комнаты' });
    }
});

// Получение данных комнаты по roomCode
router.get('/:roomCode', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;

        const room = await roomService.getRoomWithMembers(roomCode);

        if (!room) {
            return res.status(404).json({ error: 'Комната не найдена' });
        }

        // Проверяем, состоит ли пользователь в комнате
        const isMember = await RoomMember.findOne({
            where: { roomId: room.id, userId: req.user!.id },
        });

        if (!isMember) {
            return res.status(403).json({ error: 'Вы не состоите в этой комнате' });
        }

        res.json({ room });
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({ error: 'Ошибка получения данных комнаты' });
    }
});

// Вход в комнату
router.post('/:roomCode/join', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Пароль обязателен' });
        }

        const room = await roomService.joinRoom(roomCode, password, req.user!.id);

        res.json({
            room: {
                id: room.id,
                roomCode: room.roomCode,
                name: room.name,
                ownerId: room.ownerId,
            },
        });
    } catch (error: any) {
        console.error('Join room error:', error);
        res.status(400).json({ error: error.message || 'Ошибка входа в комнату' });
    }
});

// Изменение названия комнаты (только владелец)
router.put('/:roomCode/name', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Новое название обязательно' });
        }

        const room = await roomService.updateRoomName(roomCode, name, req.user!.id);

        res.json({ room });
    } catch (error: any) {
        console.error('Update room name error:', error);
        res.status(400).json({ error: error.message || 'Ошибка изменения названия' });
    }
});

// Изменение пароля комнаты (только владелец)
router.put('/:roomCode/password', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { password } = req.body;

        if (!password || password.length < 4) {
            return res.status(400).json({ error: 'Пароль должен быть не менее 4 символов' });
        }

        const room = await roomService.updateRoomPassword(roomCode, password, req.user!.id);

        res.json({ message: 'Пароль успешно изменён' });
    } catch (error: any) {
        console.error('Update room password error:', error);
        res.status(400).json({ error: error.message || 'Ошибка изменения пароля' });
    }
});

// Получение списка участников
router.get('/:roomCode/members', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;

        const room = await roomService.getRoomWithMembers(roomCode);

        if (!room) {
            return res.status(404).json({ error: 'Комната не найдена' });
        }

        res.json({ members: room.get('members') });
    } catch (error) {
        console.error('Get members error:', error);
        res.status(500).json({ error: 'Ошибка получения участников' });
    }
});

// Генерация инвайт-ссылки
router.post('/:roomCode/invite', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Пароль обязателен для генерации ссылки' });
        }

        const inviteLink = generateInviteLink(roomCode, password);

        res.json({ inviteLink });
    } catch (error) {
        console.error('Generate invite error:', error);
        res.status(500).json({ error: 'Ошибка генерации инвайт-ссылки' });
    }
});

export default router;
