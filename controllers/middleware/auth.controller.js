const express = require('express');

const service = require('../../services/auth.service');

const router = express.Router();

router.use(async (req, res, next) => {
    if (!('locals' in req)){
        req.locals = {};
    }

    req.locals.session = await service.getSessionIfValid(req);
    req.locals.account = null;

    if (req.locals.session){
        req.locals.account = await service.getAccountBySession(req.locals.session);
    }
    
    next();
});

module.exports = router;