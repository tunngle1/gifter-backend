import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface RoomMemberAttributes {
    id: number;
    roomId: number;
    userId: number;
    role: string;
    createdAt?: Date;
}

interface RoomMemberCreationAttributes extends Optional<RoomMemberAttributes, 'id' | 'role'> { }

class RoomMember extends Model<RoomMemberAttributes, RoomMemberCreationAttributes> implements RoomMemberAttributes {
    public id!: number;
    public roomId!: number;
    public userId!: number;
    public role!: string;
    public readonly createdAt!: Date;
}

RoomMember.init(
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
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id',
            },
        },
        role: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'member',
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
    },
    {
        sequelize,
        tableName: 'room_members',
        timestamps: true,
        updatedAt: false,
        underscored: true,
    }
);

export default RoomMember;
