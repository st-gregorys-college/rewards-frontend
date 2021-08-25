const express = require('express');

const website = express();
const sitePath = __dirname + '/public';

website.use('/', express.static(sitePath));

//! Dashboard
website.get('/dashboard', (req, res) => {
    res.status(301).redirect('/');
});

website.get('/', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/dashboard/index.html');
});

//! Login
website.get('/login', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/auth/login.html');
});

//! Homerooms / Green Stamps
website.get('/homerooms', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/homeroom/homerooms.html');
});

website.get('/homeroom/:code', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/homeroom/homeroom.html');
});

//! Rewards
website.get('/rewards', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/rewards/index.html');
});

//! Year Leader
website.get('/yearleader', (req, res) => {
    res.status(301).redirect('/yearleader/all');
});

website.get('/yearleader/all', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/yearleader/all.html');
});

website.get('/yearleader/statistics', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/yearleader/statistics.html');
});

website.get('/yearleader/merits', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/yearleader/merits.html');
});

//! Administration
website.get('/admin', (req, res) => {
    res.status(301).redirect('/admin/all');
});

website.get('/admin/all', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/all.html');
});

website.get('/admin/analytics', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/analytics.html');
});

website.get('/admin/appearance', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/appearance.html');
});

website.get('/admin/backup', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/backup.html');
});

website.get('/admin/export', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/export.html');
});

website.get('/admin/import', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/import.html');
});

website.get('/admin/logging', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/logging.html');
});

website.get('/admin/roles', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/roles.html');
});

website.get('/admin/users', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/admin/users.html');
});

//! Account
website.get('/account', (req, res) => {
    res.status(301).redirect('/account/general');
});

website.get('/account/general', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/account/general.html');
});

website.get('/account/security', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/account/security.html');
});

website.get('/account/notifications', (req, res) => {
    res.status(200).sendFile(sitePath + '/views/account/notifications.html');
});

website.listen(8000, () => {
    console.clear();
	console.log('\x1b[33m%s\x1b[0m', 'LISTENING ON PORT 8000');
});