import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SecretSantaGameAttributes {
    id: number;
    roomId: number;
    budget?: number;
    deadline?: Date;
    status: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
    createdAt?: Date;
    updatedAt?: Date;
}

interface SecretSantaGameCreationAttributes extends Optional<SecretSantaGameAttributes, 'id' | 'budget' | 'deadline' | 'status'> { }

class SecretSantaGame extends Model<SecretSantaGameAttributes, SecretSantaGameCreationAttributes> implements SecretSantaGameAttributes {
    public id!: number;
    public roomId!: number;
    public budget?: number;
    public deadline?: Date;
    public status!: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

SecretSantaGame.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        roomId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'room_id',
            references: {
                model: 'rooms',
                key: 'id',
            },
        },
        budget: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        deadline: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'COMPLETED'),
            allowNull: false,
            defaultValue: 'DRAFT',
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'updated_at',
        },
    },
    {
        sequelize,
        tableName: 'secret_santa_games',
        timestamps: true,
        underscored: true,
    }
);

export default SecretSantaGame;
