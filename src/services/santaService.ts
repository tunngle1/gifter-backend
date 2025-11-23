import { SecretSantaGame, SecretSantaParticipant, SecretSantaPair, User, WishlistItem } from '../models';

export async function createSantaGame(roomId: number, budget?: number, deadline?: Date) {
    const game = await SecretSantaGame.create({
        roomId,
        budget,
        deadline,
        status: 'DRAFT',
    });

    return game;
}

export async function joinSantaGame(
    gameId: number,
    userId: number,
    optionalWishText?: string,
    wishlistItemId?: number
) {
    // Проверяем, не зарегистрирован ли уже
    const existing = await SecretSantaParticipant.findOne({
        where: { gameId, userId },
    });

    if (existing) {
        throw new Error('Вы уже зарегистрированы в этой игре');
    }

    const participant = await SecretSantaParticipant.create({
        gameId,
        userId,
        optionalWishText,
        wishlistItemId,
    });

    return participant;
}

export async function drawSantaPairs(gameId: number) {
    const game = await SecretSantaGame.findByPk(gameId, {
        include: [{ model: SecretSantaParticipant, as: 'participants' }],
    });

    if (!game) {
        throw new Error('Игра не найдена');
    }

    const participants = game.get('participants') as SecretSantaParticipant[];

    if (participants.length < 2) {
        throw new Error('Недостаточно участников для жеребьёвки (минимум 2)');
    }

    // Проверяем, не была ли уже проведена жеребьёвка
    const existingPairs = await SecretSantaPair.findAll({ where: { gameId } });
    if (existingPairs.length > 0) {
        throw new Error('Жеребьёвка уже проведена');
    }

    // Алгоритм жеребьёвки: перемешиваем и создаём цепочку
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    const pairs: Array<{ gameId: number; giverUserId: number; receiverUserId: number }> = [];

    for (let i = 0; i < shuffled.length; i++) {
        const giver = shuffled[i];
        const receiver = shuffled[(i + 1) % shuffled.length]; // Замыкаем в круг

        pairs.push({
            gameId,
            giverUserId: giver.userId,
            receiverUserId: receiver.userId,
        });
    }

    await SecretSantaPair.bulkCreate(pairs);

    // Обновляем статус игры
    game.status = 'ACTIVE';
    await game.save();

    return game;
}

export async function getMyReceiver(gameId: number, userId: number) {
    const pair = await SecretSantaPair.findOne({
        where: { gameId, giverUserId: userId },
        include: [
            {
                model: User,
                as: 'receiver',
                attributes: ['id', 'telegramId', 'username', 'firstName', 'lastName'],
            },
        ],
    });

    if (!pair) {
        return null;
    }

    // Получаем данные участника (его пожелание и вишлист)
    const participant = await SecretSantaParticipant.findOne({
        where: { gameId, userId: pair.receiverUserId },
        include: [
            {
                model: WishlistItem,
                as: 'wishlistItem',
                attributes: ['id', 'title', 'url', 'comment'],
            },
        ],
    });

    return {
        receiver: pair.get('receiver'),
        wish: participant?.optionalWishText,
        wishlistItem: participant?.get('wishlistItem'),
    };
}

export async function getSantaGame(gameId: number) {
    const game = await SecretSantaGame.findByPk(gameId, {
        include: [
            {
                model: SecretSantaParticipant,
                as: 'participants',
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'username', 'firstName', 'lastName'],
                    },
                ],
            },
        ],
    });

    return game;
}
