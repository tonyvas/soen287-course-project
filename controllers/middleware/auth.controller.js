const express = require('express');

const service = require('../../services/auth.service');

const router = express.Router();

router.use(async (req, res, next) => {
    // Create storage
    if (!('locals' in req)){
        req.locals = {};
    }

    // Set session if valid, otherwise null
    req.locals.session = await service.getSessionIfValid(req);
    req.locals.account = null;

    if (req.locals.session){
        // If got session, also get account
        req.locals.account = await service.getAccountBySession(req.locals.session);
    }
    
    // Go to next handler
    next();
});

module.exports = router;