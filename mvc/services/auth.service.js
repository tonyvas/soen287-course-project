// TODO: move this to persistent storage
const accounts = [];
const sessions = [];

let nextAccountId = 1;
let nextSessionId = 1;

async function getAccountByEmail(email){
    for (let account of accounts){
        if (account.email === email){
            return account;
        }
    }

    return null;
}

async function getAccountById(id){
    for (let account of accounts){
        if (account.accountId === id){
            return account;
        }
    }

    return null;
}

async function getSessionById(id){
    for (let session of sessions){
        if (session.sessionId === id){
            return session;
        }
    }

    return null;
}

async function createAccount(email, password, firstName, lastName){
    if (await getAccountByEmail(email)){
        throw new Error(`Email is already associated with an account!`);
    }

    // TODO: add salting and hashing
    const account = {accountId: nextAccountId++, email, password, firstName, lastName};
    accounts.push(account);

    return account;
}

async function createSession(account){
    const SESSION_DURATION = 3600 * 1000;

    const token = generateToken();
    const session = {
        sessionId: nextSessionId++,
        accountId: account.accountId,
        token,
        expires: Date.now() + SESSION_DURATION
    }
    
    sessions.push(session);

    return session;
}

async function validateAccountPassword(account, password){
    return account.password === password;
}

async function validateSession(session, token){
    if (Date.now() >= session.expires){
        return false;
    }

    return session.token === token;
}

async function deleteSession(session){
    for (let i = 0; i < sessions.length; i++){
        if (sessions[i].sessionId === session.sessionId){
            return sessions.splice(i, 1);
        }
    }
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
    validateAccountPassword, validateSession
}