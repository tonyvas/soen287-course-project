const accountController = require('../storage/controllers/AccountController');

async function createAccount(email, password, firstName, lastName){
    return accountController.createAccount(email, firstName, lastName, password);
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