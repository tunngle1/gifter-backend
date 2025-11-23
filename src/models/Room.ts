import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import bcrypt from 'bcrypt';

interface RoomAttributes {
    id: number;
    roomCode: string;
    name: string;
    passwordHash: string;
    ownerId: number;
    createdAt?: Date;
    updatedAt?: Date;
}

interface RoomCreationAttributes extends Optional<RoomAttributes, 'id'> { }

class Room extends Model<RoomAttributes, RoomCreationAttributes> implements RoomAttributes {
    public id!: number;
    public roomCode!: string;
    public name!: string;
    public passwordHash!: string;
    public ownerId!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    public async validatePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.passwordHash);
    }

    public async updatePassword(newPassword: string): Promise<void> {
        this.passwordHash = await bcrypt.hash(newPassword, 10);
        await this.save();
    }

    public async updateName(newName: string): Promise<void> {
        this.name = newName;
        await this.save();
    }
}

Room.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        roomCode: {
            type: DataTypes.STRING(6),
            allowNull: false,
            unique: true,
            field: 'room_code',
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false,
            field: 'password_hash',
        },
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'owner_id',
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
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'updated_at',
        },
    },
    {
        sequelize,
        tableName: 'rooms',
        timestamps: true,
        underscored: true,
    }
);

export default Room;
