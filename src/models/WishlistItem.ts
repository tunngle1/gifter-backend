import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface WishlistItemAttributes {
    id: number;
    userId: number;
    title: string;
    url?: string;
    comment?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface WishlistItemCreationAttributes extends Optional<WishlistItemAttributes, 'id' | 'url' | 'comment'> { }

class WishlistItem extends Model<WishlistItemAttributes, WishlistItemCreationAttributes> implements WishlistItemAttributes {
    public id!: number;
    public userId!: number;
    public title!: string;
    public url?: string;
    public comment?: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

WishlistItem.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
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
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        url: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        comment: {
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
        tableName: 'wishlist_items',
        timestamps: true,
        underscored: true,
    }
);

export default WishlistItem;
