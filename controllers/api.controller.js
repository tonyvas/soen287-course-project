const router = require('express').Router();

const authService = require('../services/auth.service');
const { setAuthCookie, getAuthCookie, deleteAuthCookie } = require('../utils/authCookieUtils');

function sendResponse(res, data, status=200){
    res.status(status).json({success: status == 200, data});
}

router.post('/sign-up', async (req, res) => {
    try {
        const body = req.body;
        const [email, password, fname, lname] = [ body['email'], body['password'], body['first_name'], body['last_name'] ];

        const account = await authService.createAccount(email, password, fname, lname);
        const session = await authService.createSession(account);

        setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
        return sendResponse(res, null);
    } catch (error) {
        console.error(`POST /sign-up error: ${error.message}`);
        return sendResponse(res, { message: `Server error` }, 500);
    }
});

router.post('/sign-in', async (req, res) => {
    try {
        const body = req.body;
        const [email, password] = [ body['email'], body['password'] ];

        const account = await authService.getAccountByEmail(email);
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

        try {
            const session = await authService.createSession(account);
        
            setAuthCookie(res, session.getSessionId(), session.getToken(), session.getExpires());
            return sendResponse(res, null);
        } catch (error) {
            throw new Error(`Failed to create session: ${error.message}`);
        }
    } catch (error) {
        console.error(`POST /sign-in error: ${error.message}`);
        return sendResponse(res, { message: `Server error` }, 500);
    }
});

router.post('/sign-out', async (req, res) => {
    try {
        const cookie = getAuthCookie(req);

        if (cookie){
            const {id, token} = cookie;

            const session = await authService.getSessionById(id);
            if (session && authService.validateSessionToken(session, token)){
                await authService.deleteSession(session);
            }

            deleteAuthCookie(res);
        }
        
        return sendResponse(res, null);
    } catch (error) {
        console.error(`POST /sign-out error: ${error.message}`);
        return sendResponse(res, { message: `Server error` }, 500);
    }
});

module.exports = router;