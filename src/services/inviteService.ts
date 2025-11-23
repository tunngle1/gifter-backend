import crypto from 'crypto';

export function generateInviteLink(roomCode: string, password: string): string {
    const botUsername = process.env.TELEGRAM_BOT_USERNAME;

    if (!botUsername) {
        throw new Error('TELEGRAM_BOT_USERNAME not set');
    }

    // Кодируем данные в base64 для payload
    const payload = Buffer.from(JSON.stringify({ roomCode, password })).toString('base64');

    return `https://t.me/${botUsername}?startapp=${payload}`;
}

export function parseInvitePayload(payload: string): { roomCode: string; password: string } | null {
    try {
        const decoded = Buffer.from(payload, 'base64').toString('utf-8');
        const data = JSON.parse(decoded);

        if (data.roomCode && data.password) {
            return { roomCode: data.roomCode, password: data.password };
        }

        return null;
    } catch (error) {
        console.error('Failed to parse invite payload:', error);
        return null;
    }
}
