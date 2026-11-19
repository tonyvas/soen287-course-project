const crypto = require('crypto');

function generateSalt(){
    const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const LENGTH = 16;

    let salt = '';
    for (let i = 0; i < LENGTH; i++){
        salt += CHARS[Math.floor(Math.random() * CHARS.length)];
    }

    return salt;
}

function generateHash(data){
    const ALGORITHM = 'sha256';
    const ENCODING = 'hex';

    return crypto.createHash(ALGORITHM).update(data).digest(ENCODING);
}

module.exports = { generateSalt, generateHash };