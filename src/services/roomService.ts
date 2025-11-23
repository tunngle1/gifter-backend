import { Room, RoomMember, User } from '../models';
import bcrypt from 'bcrypt';
import { generateUniqueRoomCode } from '../utils/generateRoomCode';

export async function createRoom(name: string, password: string, ownerId: number) {
    const roomCode = await generateUniqueRoomCode();
    const passwordHash = await bcrypt.hash(password, 10);

    const room = await Room.create({
        roomCode,
        name,
        passwordHash,
        ownerId,
    });

    // Автоматически добавляем создателя в участники
    await RoomMember.create({
        roomId: room.id,
        userId: ownerId,
        role: 'owner',
    });

    return room;
}

export async function joinRoom(roomCode: string, password: string, userId: number) {
    const room = await Room.findOne({ where: { roomCode } });

    if (!room) {
        throw new Error('Комната не найдена');
    }

    const isPasswordValid = await room.validatePassword(password);
    if (!isPasswordValid) {
        throw new Error('Неверный пароль');
    }

    // Проверяем, не состоит ли уже пользователь в комнате
    const existingMember = await RoomMember.findOne({
        where: { roomId: room.id, userId },
    });

    if (existingMember) {
        return room; // Уже состоит
    }

    await RoomMember.create({
        roomId: room.id,
        userId,
        role: 'member',
    });

    return room;
}

export async function getRoomWithMembers(roomCode: string) {
    const room = await Room.findOne({
        where: { roomCode },
        include: [
            {
                model: User,
                as: 'members',
                through: { attributes: ['role', 'createdAt'] },
                attributes: ['id', 'telegramId', 'username', 'firstName', 'lastName', 'birthday'],
            },
            {
                model: User,
                as: 'owner',
                attributes: ['id', 'telegramId', 'username', 'firstName', 'lastName'],
            },
        ],
    });

    return room;
}

export async function updateRoomName(roomCode: string, newName: string, userId: number) {
    const room = await Room.findOne({ where: { roomCode } });

    if (!room) {
        throw new Error('Комната не найдена');
    }

    if (room.ownerId !== userId) {
        throw new Error('Только владелец может изменять название комнаты');
    }

    await room.updateName(newName);
    return room;
}

export async function updateRoomPassword(roomCode: string, newPassword: string, userId: number) {
    const room = await Room.findOne({ where: { roomCode } });

    if (!room) {
        throw new Error('Комната не найдена');
    }

    if (room.ownerId !== userId) {
        throw new Error('Только владелец может изменять пароль комнаты');
    }

    await room.updatePassword(newPassword);
    return room;
}
