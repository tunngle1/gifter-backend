import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface UserAttributes {
    id: number;
    telegramId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    birthday?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'username' | 'firstName' | 'lastName' | 'birthday'> { }

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    public id!: number;
    public telegramId!: string;
    public username?: string;
    public firstName?: string;
    public lastName?: string;
    public birthday?: Date;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        telegramId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            field: 'telegram_id',
        },
        username: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'first_name',
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: true,
            field: 'last_name',
        },
        birthday: {
            type: DataTypes.DATEONLY,
            allowNull: true,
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
        tableName: 'users',
        timestamps: true,
        underscored: true,
    }
);

export default User;
