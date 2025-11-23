export function generateRoomCode(): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';

    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        code += characters[randomIndex];
    }

    return code;
}

export async function generateUniqueRoomCode(): Promise<string> {
    const { Room } = await import('../models');
    let code: string;
    let exists = true;

    while (exists) {
        code = generateRoomCode();
        const room = await Room.findOne({ where: { roomCode: code } });
        exists = !!room;
    }

    return code!;
}
