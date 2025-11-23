import { Router } from 'express';
import { authenticateUser } from '../services/telegramAuth';

const router = Router();

router.post('/validate', async (req, res) => {
    try {
        const { initData } = req.body;

        if (!initData) {
            return res.status(400).json({ error: 'initData обязателен' });
        }

        const user = await authenticateUser(initData);

        if (!user) {
            return res.status(401).json({ error: 'Неверные данные аутентификации' });
        }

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
        console.error('Auth error:', error);
        res.status(500).json({ error: 'Ошибка аутентификации' });
    }
});

export default router;
