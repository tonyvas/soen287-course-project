const accountController = require('../storage/controllers/AccountController');
const sessionController = require('../storage/controllers/SessionController');

async function getAccountByEmail(email){
    return accountController.getAccountByEmail(email);
}

async function getAccountById(id){
    return accountController.getAccountById(id);
}

async function getSessionById(id){
    return sessionController.getSessionById(id);
}

async function createAccount(email, password, firstName, lastName){
    return accountController.createAccount(email, firstName, lastName, password);
}

async function createSession(account){
    const SESSION_DURATION = 3600 * 1000;

    const token = generateToken();
    const accountId = account.getAccountId();
    const expires = Date.now() + SESSION_DURATION;

    return sessionController.createSession(accountId, token, expires);
}

async function deleteSession(session){
    return sessionController.deleteSession(session);
}

function validateAccountPassword(account, password){
    return account.getPassword() === password;
}

function validateSessionToken(session, token){
    return session.getToken() === token;
}

function validateSessionNotExpired(session){
    return Date.now() < session.getExpires();
}

function generateToken(){
    const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const TOKEN_LENGTH = 64;

    let token = '';
    for (let i = 0; i < TOKEN_LENGTH; i++){
        token += CHARS[Math.floor(Math.random() * CHARS.length)];
    }

    return token;
}

module.exports = {
    getAccountByEmail, getAccountById, getSessionById,
    createAccount, createSession, deleteSession,
    validateAccountPassword, validateSessionToken, validateSessionNotExpired
}