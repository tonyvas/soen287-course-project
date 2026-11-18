const router = require('express').Router();

router.get('/', (req, res) => {
    const data = {}

    res.render('home.ejs', {data})
});

router.get('/login', (req, res) => {
    const data = {}

    res.render('login.ejs', {data})
});

router.get('/logout', (req, res) => {
    const data = {}

    res.render('logout.ejs', {data})
});

module.exports = router;