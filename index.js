const express = require('express');
const website = express();
const sitePath = __dirname + '/public';

website.use('/', express.static(sitePath));

//? -----------------------------------------
//? WEBSITE
//? -----------------------------------------

website.get('/', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/dashboard.html');
});

website.get('/dashboard', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/dashboard.html');
});

website.get('/login', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/login.html');
});

website.get('/greenstamps', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/greenstamps.html');
});

website.get('/rewards', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/rewards.html');
});

website.get('/yearcoordinator', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/yearcoordinator.html');
});

website.get('/administration', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/administration.html');
});

website.get('/greenstamps/:code/homeroom', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/homeroom.html');
});

website.get('/account', (req, res) => {
    res.status(301).redirect('/account/general');
});

website.get('/account/general', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/account/general.html');
});

website.get('/account/security', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/account/security.html');
});

website.get('/account/notifications', (req, res) => {
    res.status(200).sendFile(sitePath + '/assets/pages/account/notifications.html');
});


//? -----------------------------------------
//? WEB SERVER
//? -----------------------------------------
website.listen(8000, () => {
    console.clear();
	console.log('\x1b[33m%s\x1b[0m', 'LISTENING ON PORT 8000');
});