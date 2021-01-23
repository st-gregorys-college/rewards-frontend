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

//? -----------------------------------------
//? API
//? -----------------------------------------

website.post('/user/claims/', async (req, res) => {
    const userId = req.query.uid;
    
    if (!userId) return;

	const { customClaims : userClaims } = await firebase.auth().getUser(userId);

	res.status(200).send(userClaims);
});

//? -----------------------------------------
//? WEB SERVER
//? -----------------------------------------
website.listen(8000, () => {
	console.log('\x1b[33m%s\x1b[0m', 'LISTENING ON PORT 8000');
});