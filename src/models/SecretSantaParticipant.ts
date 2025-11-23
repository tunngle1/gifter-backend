import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SecretSantaParticipantAttributes {
    id: number;
    gameId: number;
    userId: number;
    optionalWishText?: string;
    wishlistItemId?: number;
    createdAt?: Date;
}

interface SecretSantaParticipantCreationAttributes extends Optional<SecretSantaParticipantAttributes, 'id' | 'optionalWishText' | 'wishlistItemId'> { }

class SecretSantaParticipant extends Model<SecretSantaParticipantAttributes, SecretSantaParticipantCreationAttributes> implements SecretSantaParticipantAttributes {
    public id!: number;
    public gameId!: number;
    public userId!: number;
    public optionalWishText?: string;
    public wishlistItemId?: number;
    public readonly createdAt!: Date;
}

SecretSantaParticipant.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        gameId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'game_id',
            references: {
                model: 'secret_santa_games',
                key: 'id',
            },
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id',
            },
        },
        optionalWishText: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: 'optional_wish_text',
        },
        wishlistItemId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'wishlist_item_id',
            references: {
                model: 'wishlist_items',
                key: 'id',
            },
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
    },
    {
        sequelize,
        tableName: 'secret_santa_participants',
        timestamps: true,
        updatedAt: false,
        underscored: true,
    }
);

export default SecretSantaParticipant;
