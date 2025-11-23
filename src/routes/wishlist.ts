import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { WishlistItem, WishlistReservation, User, RoomMember } from '../models';

const router = Router();

// Получение вишлиста пользователя
router.get('/:userId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { userId } = req.params;
        const { roomId } = req.query;

        const items = await WishlistItem.findAll({
            where: { userId: parseInt(userId) },
            include: [
                {
                    model: WishlistReservation,
                    as: 'reservations',
                    required: false,
                    where: roomId ? { roomId: parseInt(roomId as string) } : {},
                },
            ],
            order: [['createdAt', 'DESC']],
        });

        // Если это свой вишлист, не показываем брони
        const isOwnWishlist = req.user!.id === parseInt(userId);

        const formattedItems = items.map((item) => {
            const reservations = item.get('reservations') as WishlistReservation[];
            const isReserved = reservations && reservations.length > 0;
            const isReservedByMe = reservations?.some(r => r.reservedByUserId === req.user!.id);

            return {
                id: item.id,
                title: item.title,
                url: item.url,
                comment: item.comment,
                createdAt: item.createdAt,
                isReserved: isOwnWishlist ? false : isReserved,
                isReservedByMe: isOwnWishlist ? false : isReservedByMe,
            };
        });

        res.json({ items: formattedItems });
    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ error: 'Ошибка получения вишлиста' });
    }
});

// Добавление подарка в вишлист
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { title, url, comment } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Название подарка обязательно' });
        }

        const item = await WishlistItem.create({
            userId: req.user!.id,
            title,
            url,
            comment,
        });

        res.json({ item });
    } catch (error) {
        console.error('Add wishlist item error:', error);
        res.status(500).json({ error: 'Ошибка добавления подарка' });
    }
});

// Редактирование подарка
router.put('/:itemId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { itemId } = req.params;
        const { title, url, comment } = req.body;

        const item = await WishlistItem.findByPk(parseInt(itemId));

        if (!item) {
            return res.status(404).json({ error: 'Подарок не найден' });
        }

        if (item.userId !== req.user!.id) {
            return res.status(403).json({ error: 'Вы можете редактировать только свои подарки' });
        }

        if (title) item.title = title;
        if (url !== undefined) item.url = url;
        if (comment !== undefined) item.comment = comment;

        await item.save();

        res.json({ item });
    } catch (error) {
        console.error('Update wishlist item error:', error);
        res.status(500).json({ error: 'Ошибка редактирования подарка' });
    }
});

// Удаление подарка
router.delete('/:itemId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { itemId } = req.params;

        const item = await WishlistItem.findByPk(parseInt(itemId));

        if (!item) {
            return res.status(404).json({ error: 'Подарок не найден' });
        }

        if (item.userId !== req.user!.id) {
            return res.status(403).json({ error: 'Вы можете удалять только свои подарки' });
        }

        await item.destroy();

        res.json({ message: 'Подарок удалён' });
    } catch (error) {
        console.error('Delete wishlist item error:', error);
        res.status(500).json({ error: 'Ошибка удаления подарка' });
    }
});

// Бронирование подарка
router.post('/:itemId/reserve', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { itemId } = req.params;
        const { roomId } = req.body;

        if (!roomId) {
            return res.status(400).json({ error: 'roomId обязателен' });
        }

        const item = await WishlistItem.findByPk(parseInt(itemId));

        if (!item) {
            return res.status(404).json({ error: 'Подарок не найден' });
        }

        if (item.userId === req.user!.id) {
            return res.status(400).json({ error: 'Нельзя бронировать свои подарки' });
        }

        // Проверяем, состоит ли пользователь в комнате
        const isMember = await RoomMember.findOne({
            where: { roomId: parseInt(roomId), userId: req.user!.id },
        });

        if (!isMember) {
            return res.status(403).json({ error: 'Вы не состоите в этой комнате' });
        }

        // Проверяем, не забронирован ли уже
        const existing = await WishlistReservation.findOne({
            where: { wishlistItemId: parseInt(itemId), roomId: parseInt(roomId) },
        });

        if (existing) {
            return res.status(400).json({ error: 'Подарок уже забронирован' });
        }

        const reservation = await WishlistReservation.create({
            wishlistItemId: parseInt(itemId),
            reservedByUserId: req.user!.id,
            roomId: parseInt(roomId),
        });

        res.json({ reservation });
    } catch (error) {
        console.error('Reserve wishlist item error:', error);
        res.status(500).json({ error: 'Ошибка бронирования подарка' });
    }
});

// Снятие брони
router.delete('/:itemId/unreserve', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { itemId } = req.params;
        const { roomId } = req.body;

        const reservation = await WishlistReservation.findOne({
            where: {
                wishlistItemId: parseInt(itemId),
                reservedByUserId: req.user!.id,
                roomId: parseInt(roomId),
            },
        });

        if (!reservation) {
            return res.status(404).json({ error: 'Бронь не найдена' });
        }

        await reservation.destroy();

        res.json({ message: 'Бронь снята' });
    } catch (error) {
        console.error('Unreserve wishlist item error:', error);
        res.status(500).json({ error: 'Ошибка снятия брони' });
    }
});

export default router;
