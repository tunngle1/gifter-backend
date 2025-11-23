import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface WishlistReservationAttributes {
    id: number;
    wishlistItemId: number;
    reservedByUserId: number;
    roomId: number;
    createdAt?: Date;
}

interface WishlistReservationCreationAttributes extends Optional<WishlistReservationAttributes, 'id'> { }

class WishlistReservation extends Model<WishlistReservationAttributes, WishlistReservationCreationAttributes> implements WishlistReservationAttributes {
    public id!: number;
    public wishlistItemId!: number;
    public reservedByUserId!: number;
    public roomId!: number;
    public readonly createdAt!: Date;
}

WishlistReservation.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        wishlistItemId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'wishlist_item_id',
            references: {
                model: 'wishlist_items',
                key: 'id',
            },
        },
        reservedByUserId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'reserved_by_user_id',
            references: {
                model: 'users',
                key: 'id',
            },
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
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            field: 'created_at',
        },
    },
    {
        sequelize,
        tableName: 'wishlist_reservations',
        timestamps: true,
        updatedAt: false,
        underscored: true,
    }
);

export default WishlistReservation;
