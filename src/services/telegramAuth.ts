import crypto from 'crypto';
import { User } from '../models';

interface TelegramWebAppInitData {
    query_id?: string;
    user?: {
        id: number;
        first_name?: string;
        last_name?: string;
        username?: string;
        language_code?: string;
    };
    auth_date: number;
    hash: string;
}

export function validateTelegramWebAppData(initData: string): TelegramWebAppInitData | null {
    try {
        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        if (!botToken) {
            throw new Error('TELEGRAM_BOT_TOKEN not set');
        }

        const params = new URLSearchParams(initData);
        const hash = params.get('hash');
        params.delete('hash');

        // Сортируем параметры и создаем строку для проверки
        const dataCheckString = Array.from(params.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}=${value}`)
            .join('\n');

        // Создаем секретный ключ из токена бота
        const secretKey = crypto
            .createHmac('sha256', 'WebAppData')
            .update(botToken)
            .digest();

        // Вычисляем хэш
        const calculatedHash = crypto
            .createHmac('sha256', secretKey)
            .update(dataCheckString)
            .digest('hex');

        if (calculatedHash !== hash) {
            return null;
        }

        // Проверяем время (не старше 1 часа)
        const authDate = parseInt(params.get('auth_date') || '0');
        const currentTime = Math.floor(Date.now() / 1000);
        if (currentTime - authDate > 3600) {
            return null;
        }

        const userParam = params.get('user');
        if (!userParam) {
            return null;
        }

        const user = JSON.parse(userParam);

        return {
            query_id: params.get('query_id') || undefined,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                username: user.username,
                language_code: user.language_code,
            },
            auth_date: authDate,
            hash: hash!,
        };
    } catch (error) {
        console.error('Telegram auth validation error:', error);
        return null;
    }
}

export async function authenticateUser(initData: string): Promise<User | null> {
    const validatedData = validateTelegramWebAppData(initData);

    if (!validatedData || !validatedData.user) {
        return null;
    }

    const telegramUser = validatedData.user;

    // Находим или создаем пользователя
    let [user] = await User.findOrCreate({
        where: { telegramId: telegramUser.id.toString() },
        defaults: {
            telegramId: telegramUser.id.toString(),
            username: telegramUser.username,
            firstName: telegramUser.first_name,
            lastName: telegramUser.last_name,
        },
    });

    // Обновляем данные пользователя, если они изменились
    if (
        user.username !== telegramUser.username ||
        user.firstName !== telegramUser.first_name ||
        user.lastName !== telegramUser.last_name
    ) {
        user.username = telegramUser.username;
        user.firstName = telegramUser.first_name;
        user.lastName = telegramUser.last_name;
        await user.save();
    }

    return user;
}
