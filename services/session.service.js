const sessionController = require('../storage/controllers/SessionController');

async function createSession(account){
    // 24 hours
    const SESSION_DURATION = 24 * 3600 * 1000;

    const token = generateToken();
    const accountId = account.getAccountId();
    const expires = Date.now() + SESSION_DURATION;

    // Start session for account
    return sessionController.createSession(accountId, token, expires);
}

async function getSessionById(id){
    return sessionController.getSessionById(id);
}

async function deleteSession(session){
    return sessionController.deleteSession(session);
}

function generateToken(){
    const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const TOKEN_LENGTH = 64;

    let token = '';
    // Pick 64 random chars
    for (let i = 0; i < TOKEN_LENGTH; i++){
        token += CHARS[Math.floor(Math.random() * CHARS.length)];
    }

    return token;
}

module.exports = {
    createSession, getSessionById, deleteSession
}