const AUTH_COOKIE_NAME = 'session';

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

module.exports = {
    setAuthCookie, getAuthCookie, deleteAuthCookie
}