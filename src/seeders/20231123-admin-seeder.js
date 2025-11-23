'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('admins', [
            {
                telegram_id: '414153884',
                created_at: new Date(),
            },
        ], {});
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('admins', { telegram_id: '414153884' }, {});
    }
};
