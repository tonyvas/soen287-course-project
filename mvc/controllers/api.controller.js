const router = require('express').Router();

const authService = require('../services/auth.service');

const AUTH_COOKIE_NAME = 'session';

function sendResponse(res, data, status=200){
    res.status(status).json({success: status == 200, data});
}

function setAuthCookie(res, id, token, expires){
    const value = JSON.stringify({id, token});
    const options = { httpOnly: true, secure: false, expires: new Date(expires) }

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

router.post('/sign-up', async (req, res) => {
    const body = req.body;
    const [email, password, fname, lname] = [ body['email'], body['password'], body['first_name'], body['last_name'] ];

    if (await authService.getAccountByEmail(email)){
        return sendResponse(res, {message: 'Email already in use!'}, 400);
    }

    const account = await authService.createAccount(email, password, fname, lname);
    const session = await authService.createSession(account);

    setAuthCookie(res, session.sessionId, session.token, session.expires);
    return sendResponse(res, {});
});

router.post('/sign-in', async (req, res) => {
    const body = req.body;
    const [email, password] = [ body['email'], body['password'] ];

    const account = await authService.getAccountByEmail(email);
    if (!account || !(await authService.validateAccountPassword(account, password))){
        return sendResponse(res, {message: 'Invalid login!'}, 400);
    }

    const session = await authService.createSession(account);
    
    setAuthCookie(res, session.sessionId, session.token, session.expires);
    return sendResponse(res, {session: {id: session.sessionId, token: session.token, expires: session.expires}});
});

router.post('/sign-out', async (req, res) => {
    const cookie = getAuthCookie(req);
    if (cookie){
        const {id, token} = cookie;

        const session = await authService.getSessionById(id);
        if (session && session.token === token){
            await authService.deleteSession(session);
        }
    }
    
    deleteAuthCookie(res);
    return sendResponse(res, {});
});

module.exports = router;