import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface AdminAttributes {
    id: number;
    telegramId: string;
    createdAt?: Date;
}

interface AdminCreationAttributes extends Optional<AdminAttributes, 'id'> { }

class Admin extends Model<AdminAttributes, AdminCreationAttributes> implements AdminAttributes {
    public id!: number;
    public telegramId!: string;
    public readonly createdAt!: Date;
}

Admin.init(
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
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
    },
    {
        sequelize,
        tableName: 'admins',
        timestamps: true,
        updatedAt: false,
        underscored: true,
    }
);

export default Admin;
