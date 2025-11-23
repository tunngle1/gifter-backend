import User from './User';
import Room from './Room';
import RoomMember from './RoomMember';
import WishlistItem from './WishlistItem';
import WishlistReservation from './WishlistReservation';
import Event from './Event';
import SecretSantaGame from './SecretSantaGame';
import SecretSantaParticipant from './SecretSantaParticipant';
import SecretSantaPair from './SecretSantaPair';
import Admin from './Admin';

// User <-> Room (через RoomMember)
User.belongsToMany(Room, { through: RoomMember, foreignKey: 'userId', as: 'rooms' });
Room.belongsToMany(User, { through: RoomMember, foreignKey: 'roomId', as: 'members' });

// Room -> User (owner)
Room.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Room, { foreignKey: 'ownerId', as: 'ownedRooms' });

// RoomMember associations
RoomMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });
RoomMember.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

// WishlistItem -> User
WishlistItem.belongsTo(User, { foreignKey: 'userId', as: 'owner' });
User.hasMany(WishlistItem, { foreignKey: 'userId', as: 'wishlistItems' });

// WishlistReservation associations
WishlistReservation.belongsTo(WishlistItem, { foreignKey: 'wishlistItemId', as: 'wishlistItem' });
WishlistReservation.belongsTo(User, { foreignKey: 'reservedByUserId', as: 'reservedBy' });
WishlistReservation.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });

WishlistItem.hasMany(WishlistReservation, { foreignKey: 'wishlistItemId', as: 'reservations' });

// Event associations
Event.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });
Event.belongsTo(User, { foreignKey: 'forUserId', as: 'forUser' });
Room.hasMany(Event, { foreignKey: 'roomId', as: 'events' });

// SecretSantaGame associations
SecretSantaGame.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });
Room.hasMany(SecretSantaGame, { foreignKey: 'roomId', as: 'santaGames' });

// SecretSantaParticipant associations
SecretSantaParticipant.belongsTo(SecretSantaGame, { foreignKey: 'gameId', as: 'game' });
SecretSantaParticipant.belongsTo(User, { foreignKey: 'userId', as: 'user' });
SecretSantaParticipant.belongsTo(WishlistItem, { foreignKey: 'wishlistItemId', as: 'wishlistItem' });

SecretSantaGame.hasMany(SecretSantaParticipant, { foreignKey: 'gameId', as: 'participants' });

// SecretSantaPair associations
SecretSantaPair.belongsTo(SecretSantaGame, { foreignKey: 'gameId', as: 'game' });
SecretSantaPair.belongsTo(User, { foreignKey: 'giverUserId', as: 'giver' });
SecretSantaPair.belongsTo(User, { foreignKey: 'receiverUserId', as: 'receiver' });

SecretSantaGame.hasMany(SecretSantaPair, { foreignKey: 'gameId', as: 'pairs' });

export {
    User,
    Room,
    RoomMember,
    WishlistItem,
    WishlistReservation,
    Event,
    SecretSantaGame,
    SecretSantaParticipant,
    SecretSantaPair,
    Admin
};
