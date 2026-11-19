const accountController = require('../storage/controllers/AccountController');
const hashing = require('../utils/hashing');

async function createAccount(email, password, firstName, lastName){
    // Generate salt, add to password, and hash result
    const salt = hashing.generateSalt();
    const hash = hashing.generateHash(password + salt);

    return accountController.createAccount(email, firstName, lastName, salt, hash);
}

async function getAccountById(id){
    return accountController.getAccountById(id);
}

async function getAccountByEmail(email){
    return accountController.getAccountByEmail(email);
}

module.exports = {
    createAccount, getAccountById, getAccountByEmail
}