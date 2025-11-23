import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SecretSantaPairAttributes {
    id: number;
    gameId: number;
    giverUserId: number;
    receiverUserId: number;
    createdAt?: Date;
}

interface SecretSantaPairCreationAttributes extends Optional<SecretSantaPairAttributes, 'id'> { }

class SecretSantaPair extends Model<SecretSantaPairAttributes, SecretSantaPairCreationAttributes> implements SecretSantaPairAttributes {
    public id!: number;
    public gameId!: number;
    public giverUserId!: number;
    public receiverUserId!: number;
    public readonly createdAt!: Date;
}

SecretSantaPair.init(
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
        giverUserId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'giver_user_id',
            references: {
                model: 'users',
                key: 'id',
            },
        },
        receiverUserId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'receiver_user_id',
            references: {
                model: 'users',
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
        tableName: 'secret_santa_pairs',
        timestamps: true,
        updatedAt: false,
        underscored: true,
    }
);

export default SecretSantaPair;
