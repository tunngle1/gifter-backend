import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { Admin } from '../models';

export async function adminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Требуется аутентификация' });
        }

        const admin = await Admin.findOne({
            where: { telegramId: req.user.telegramId },
        });

        if (!admin) {
            return res.status(403).json({ error: 'Доступ запрещён. Требуются права администратора.' });
        }

        next();
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(500).json({ error: 'Ошибка проверки прав' });
    }
}
