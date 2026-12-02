const Claim = require('./Claim');

// Claim associations
Claim.belongsTo(User, { foreignKey: 'claimantId', as: 'claimant' });
Claim.belongsTo(FoundItem, { foreignKey: 'foundItemId', as: 'foundItem' });
Claim.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

FoundItem.hasMany(Claim, { foreignKey: 'foundItemId', as: 'claims' });
User.hasMany(Claim, { foreignKey: 'claimantId', as: 'claims' });

module.exports = { sequelize, User, LostItem, FoundItem, Complaint, Invite, Claim };