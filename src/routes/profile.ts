import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { User, WishlistItem } from '../models';

const router = Router();

// Получение профиля пользователя
router.get('/:userId', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findByPk(parseInt(userId), {
            attributes: ['id', 'telegramId', 'username', 'firstName', 'lastName', 'birthday'],
        });

        if (!user) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Ошибка получения профиля' });
    }
});

// Обновление своего профиля
router.put('/', authMiddleware, async (req: AuthRequest, res) => {
    try {
        const { birthday, firstName, lastName } = req.body;

        const user = req.user!;

        if (birthday) {
            const birthdayDate = new Date(birthday);
            if (isNaN(birthdayDate.getTime()) || birthdayDate >= new Date()) {
                return res.status(400).json({ error: 'Некорректная дата рождения' });
            }
            user.birthday = birthdayDate;
        }

        if (firstName !== undefined) user.firstName = firstName;
        if (lastName !== undefined) user.lastName = lastName;

        await user.save();

        res.json({
            user: {
                id: user.id,
                telegramId: user.telegramId,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                birthday: user.birthday,
            },
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Ошибка обновления профиля' });
    }
});

export default router;
