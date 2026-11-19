const express = require('express');

const HTTPErrors = require('../errors/http-errors');

const authService = require('../services/auth.service');
const accountService = require('../services/account.service');
const sessionService = require('../services/session.service');
const householdService = require('../services/household.service');

function sendResponse(res, data, status=200, success=null){
    if (success === null){
        // If success not specified, get it from the status
        success = status == 200;
    }

    res.status(status).json({success, data});
}

function isAuthenticated(req){
    return req.locals && req.locals.session && req.locals.account;
}

function ensureAuthenticated(req){
    if (!isAuthenticated(req)){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to ${req.url}`);
    }
}

const router = express.Router();

router.post('/sign-up', async (req, res) => {
    const body = req.body;
    const [email, password, fname, lname] = [ body['email'], body['password'], body['first_name'], body['last_name'] ];

    const account = await accountService.createAccount(email, password, fname, lname);
    const session = await sessionService.createSession(account);

    authService.setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
    return sendResponse(res, null);
});

router.post('/sign-in', async (req, res) => {
    const body = req.body;
    const [email, password] = [ body['email'], body['password'] ];

    const account = await accountService.getAccountByEmail(email);
    if (!account || !authService.validateAccountPassword(account, password)){
        if (!account){
            console.log(`Failed login, invalid email: ${email}`);
        }
        else{
            console.log(`Failed login, wrong password for account ID=${account.getAccountId()}`);
        }

        return sendResponse(res, {message: 'Invalid login!'}, 400);
    }
    else{
        console.log(`Successful login for account ID=${account.getAccountId()}`);
    }

    const session = await sessionService.createSession(account);
    
    authService.setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
    return sendResponse(res, null);
});

router.post('/sign-out', async (req, res) => {
    const cookie = authService.getAuthCookie(req);

    if (cookie){
        const {id, token} = cookie;

        const session = await sessionService.getSessionById(id);
        if (session && authService.validateSessionToken(session, token)){
            await sessionService.deleteSession(session);
        }

        authService.deleteAuthCookie(res);
    }
    
    return sendResponse(res, null);
});

router.get('/households', async (req, res) => {
    ensureAuthenticated(req);

    const account = req.locals.account;
    const households = await householdService.getHouseholdsByAccount(account);

    const clientObjects = households.map(h => h.toClientObject());
    return sendResponse(res, {households: clientObjects});
});

router.post('/households', async (req, res) => {
    ensureAuthenticated(req);

    const account = req.locals.account;
    const body = req.body;

    const name = body['name'];
    const household = await householdService.createHousehold(account, name);
    
    return sendResponse(res, {household: household.toClientObject()});
});

router.delete('/households', async (req, res) => {
    ensureAuthenticated(req);

    const account = req.locals.account;
    const householdId = req.body['householdId'];

    const household = await householdService.getHouseholdById(householdId);
    if (household.getAccountIds().indexOf(account.getAccountId()) < 0){
        throw new HTTPErrors.UnauthorizedError(`You do not have access to household ${householdId}!`);
    }

    await householdService.deleteHousehold(household);
    return sendResponse(res, null);
});

module.exports = router;