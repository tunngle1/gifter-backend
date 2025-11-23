import { Request, Response, NextFunction } from 'express';
import { authenticateUser } from '../services/telegramAuth';
import { User } from '../models';

export interface AuthRequest extends Request {
    user?: User;
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        const initData = req.headers['x-telegram-init-data'] as string;

        if (!initData) {
            return res.status(401).json({ error: 'Отсутствуют данные аутентификации' });
        }

        const user = await authenticateUser(initData);

        if (!user) {
            return res.status(401).json({ error: 'Неверные данные аутентификации' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Ошибка аутентификации' });
    }
}
