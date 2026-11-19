const express = require('express');

const service = require('../../services/auth.service');

const router = express.Router();

router.use(async (req, res, next) => {
    req.locals = {
        session: await service.getSessionIfValid(req)
    };
    
    next();
});

module.exports = router;