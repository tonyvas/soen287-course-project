const sessionService = require('./session.service');
const accountService = require('./account.service');
const hashing = require('../utils/hashing');

const AUTH_COOKIE_NAME = 'session';

function validateAccountPassword(account, password){
    // Add account's salt to input password
    const salted = password + account.getPasswordSalt();

    // Hash the salted password
    const hashed = hashing.generateHash(salted);

    // If hashes match, input password was correct
    return account.getPasswordHash() === hashed;
}

function validateSessionToken(session, token){
    return session.getToken() === token;
}

function validateSessionNotExpired(session){
    return Date.now() < session.getExpires();
}

function setAuthCookie(res, id, token, expires){
    const value = JSON.stringify({id, token});
    const options = { httpOnly: true, secure: false, expires: new Date(expires) }

    // Write cookie
    res.cookie(AUTH_COOKIE_NAME, value, options);
}

function getAuthCookie(req){
    if (!(AUTH_COOKIE_NAME in req.cookies)){
        return null;
    }

    const cookie = req.cookies[AUTH_COOKIE_NAME];
    return JSON.parse(cookie);
}

function deleteAuthCookie(res){
    res.clearCookie(AUTH_COOKIE_NAME);
}

async function getSessionIfValid(req){
    // Get cookie
    const cookie = getAuthCookie(req);
    if (!cookie){
        return null;
    }

    // Get session
    const {id, token} = cookie;
    const session = await sessionService.getSessionById(id);

    if (!session){
        // Can't find session
        console.log(`Client has invalid session ID: ${id}`);
        return null;
    }
    
    if (!validateSessionToken(session, token)){
        // Bad token
        console.log(`Client has wrong token for session ID=${id}: ${token}`);
        return null;
    }

    if (!validateSessionNotExpired(session)){
        // Session expired
        console.log(`Client has expired session with ID=${id}`);
        return null;
    }

    return session;
}

async function getAccountBySession(session){
    const accountId = session.getAccountId();
    return accountService.getAccountById(accountId);
}

module.exports = {
    validateAccountPassword, validateSessionToken, validateSessionNotExpired,
    getAuthCookie, setAuthCookie, deleteAuthCookie,
    getSessionIfValid, getAccountBySession
}