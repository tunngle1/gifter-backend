import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { Room, RoomMember } from '../models';
import * as santaService from '../services/santaService';

const router = Router();

// Создание игры Тайный Санта
router.post('/:roomCode/santa', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;
        const { budget, deadline } = req.body;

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

        const game = await santaService.createSantaGame(
            room.id,
            budget ? parseFloat(budget) : undefined,
            deadline ? new Date(deadline) : undefined
        );

        res.json({ game });
    } catch (error) {
        console.error('Create santa game error:', error);
        res.status(500).json({ error: 'Ошибка создания игры' });
    }
});

// Получение активной игры комнаты
router.get('/:roomCode/santa', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { roomCode } = req.params;

        const room = await Room.findOne({ where: { roomCode } });

        if (!room) {
            return res.status(404).json({ error: 'Комната не найдена' });
        }

        const game = await santaService.getSantaGame(room.id);

        res.json({ game });
    } catch (error) {
        console.error('Get santa game error:', error);
        res.status(500).json({ error: 'Ошибка получения игры' });
    }
});

// Регистрация в игре
router.post('/santa/:gameId/join', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { gameId } = req.params;
        const { optionalWishText, wishlistItemId } = req.body;

        const participant = await santaService.joinSantaGame(
            parseInt(gameId),
            req.user!.id,
            optionalWishText,
            wishlistItemId ? parseInt(wishlistItemId) : undefined
        );

        res.json({ participant });
    } catch (error: any) {
        console.error('Join santa game error:', error);
        res.status(400).json({ error: error.message || 'Ошибка регистрации в игре' });
    }
});

// Жеребьёвка
router.post('/santa/:gameId/draw', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { gameId } = req.params;

        const game = await santaService.drawSantaPairs(parseInt(gameId));

        res.json({ game, message: 'Жеребьёвка проведена успешно!' });
    } catch (error: any) {
        console.error('Draw santa pairs error:', error);
        res.status(400).json({ error: error.message || 'Ошибка жеребьёвки' });
    }
});

// Получение своего получателя
router.get('/santa/:gameId/my-receiver', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { gameId } = req.params;

        const result = await santaService.getMyReceiver(parseInt(gameId), req.user!.id);

        if (!result) {
            return res.status(404).json({ error: 'Вы не участвуете в этой игре или жеребьёвка ещё не проведена' });
        }

        res.json(result);
    } catch (error) {
        console.error('Get my receiver error:', error);
        res.status(500).json({ error: 'Ошибка получения получателя' });
    }
});

export default router;
