import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface EventAttributes {
    id: number;
    roomId: number;
    forUserId?: number;
    title: string;
    type: 'BIRTHDAY' | 'OTHER';
    date: Date;
    description?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface EventCreationAttributes extends Optional<EventAttributes, 'id' | 'forUserId' | 'description' | 'type'> { }

class Event extends Model<EventAttributes, EventCreationAttributes> implements EventAttributes {
    public id!: number;
    public roomId!: number;
    public forUserId?: number;
    public title!: string;
    public type!: 'BIRTHDAY' | 'OTHER';
    public date!: Date;
    public description?: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Event.init(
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
        forUserId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: 'for_user_id',
            references: {
                model: 'users',
                key: 'id',
            },
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM('BIRTHDAY', 'OTHER'),
            allowNull: false,
            defaultValue: 'OTHER',
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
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
        tableName: 'events',
        timestamps: true,
        underscored: true,
    }
);

export default Event;
