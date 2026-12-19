const crypto = require('crypto');

function hashPassword(password, salt = 'jc_sdg17') {
  return crypto
    .createHash('sha256')
    .update(`${salt}:${String(password || '')}`)
    .digest('hex');
}

function verifyPassword(plain, stored) {
  if (!stored) return false;
  if (stored.length === 64 && /^[a-f0-9]+$/i.test(stored)) {
    return hashPassword(plain) === stored;
  }
  return String(plain) === String(stored);
}

module.exports = { hashPassword, verifyPassword };
