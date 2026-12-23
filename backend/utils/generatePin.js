const LiveGame = require('../models/LiveGame');

const generateUniquePin = async () => {
  for (let i = 0; i < 20; i += 1) {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const existing = await LiveGame.findOne({ pin }).select('_id');
    if (!existing) return pin;
  }
  throw new Error('Could not generate a unique game PIN. Please try again.');
};

module.exports = generateUniquePin;
