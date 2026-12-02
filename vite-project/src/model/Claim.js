const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Claim = sequelize.define('Claim', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  foundItemId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'found_item_id',
  },
  claimantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'claimant_id',
  },
  proofDescription: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'proof_description',
  },
  proofImage: {
    type: DataTypes.STRING(255),
    field: 'proof_image',
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
  },
  reviewedBy: {
    type: DataTypes.INTEGER,
    field: 'reviewed_by',
  },
  reviewNotes: {
    type: DataTypes.TEXT,
    field: 'review_notes',
  },
  qrCode: {
    type: DataTypes.STRING(255),
    field: 'qr_code',
  },
  reviewedAt: {
    type: DataTypes.DATE,
    field: 'reviewed_at',
  },
}, {
  tableName: 'claims',
  timestamps: true,
});

module.exports = Claim;