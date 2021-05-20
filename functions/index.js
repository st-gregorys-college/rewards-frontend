const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');

const express = require('express');
const cors = require('cors');

require('dotenv').config();

// Set defaults for functions
const REWARDS_URL = process.env.REWARDS_URL;
const EMAIL_ADDRESS = process.env.REWARDS_EMAIL_ADDRESS;
const PORT = 3000;
const REGION = 'australia-southeast1';

// Create mail transport for nodemailer
let mailTransport = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.REWARDS_EMAIL_ADDRESS,
        pass: process.env.REWARDS_EMAIL_CREDENTIALS,
    },
});

// Initialise Firebase
const SERVICE_ACCOUNT = require('./serviceAccount.json');

firebase.initializeApp({
	credential: firebase.credential.cert(SERVICE_ACCOUNT),
	databaseURL: 'https://st-gregs-rewards-production.firebaseio.com/',
});

// Set defaults for API
const api = express();
const main = express();

// Endpoint configuration
main.use(cors());
main.use('/api/v1/', api);

exports.API = functions.region(REGION).https.onRequest(main);

// Start dev environment
main.listen(PORT, () => {
	console.clear();
	console.log('\x1b[33m%s\x1b[0m',  `LISTENING ON PORT ${PORT}`);
});


/**
 * Sends push notifications when a student receives a point
 */
exports.PushNotificationHandler = functions.region(REGION).database.ref('Logs/Students/{StudentNumber}/{pushID}').onWrite(async (snapshot, context) => {
	const { Points, Staff, Reason } = snapshot.after.val();
	const { StudentNumber } = context.params;

	const { FCMToken:token } = await (
		await firebase.database().ref(`/Users/${StudentNumber}`).once('value')
	).val();

	if (!token) return; // Doesn't have fcm token

	// Setup notification
	const title = 'St Greg\'s Rewards';

	const body = (Reason === 'Positive Merit')
		? `You received a ${Reason} from ${Staff}.`
		: `You received ${Points} ${parseInt(Points) === 1 ? 'point' : 'points'} from ${Staff} for ${Reason}`;

	const payload = {
		notification: {
			title: title,
			body: body,
			click_action: REWARDS_URL,
			icon: `${REWARDS_URL}/assets/img/notifications.png`
		}
	};

	return await firebase.messaging().sendToDevice(token, payload);
});


/**
 * 
 */
exports.PositiveMeritHandler = functions.region(REGION).database.ref('Logs/Students/{studentID}/{pushID}').onWrite(async (snapshot, context) => {
	const { Reason, Email, StudentNumber, Subject, Comment, Student, Agility, Staff } = snapshot.after.val();

	if (Reason !== 'Positive Merit') return;
	if (!Email) return;

	let formattedStaffName = `${Staff[0].toUpperCase()} ${Staff[1].toUpperCase() + Staff.substring(2)}`;

	// Format staff name
	if (Staff.substring(1, 3) === 'mc') {
		formattedStaffName = `${Staff[0].toUpperCase()} ${Staff[1].toUpperCase()}${Staff[2]}${Staff[3].toUpperCase()}${Staff.substring(4)}`;
	}

	if (Staff === 'mobrien' || Staff === 'boflynn') {
		formattedStaffName = `${Staff[0].toUpperCase()} ${Staff[1].toUpperCase()}'${Staff[2].toUpperCase()}${Staff.substring(3)}`;
	}

	// Create email template
	const mailOptions = {
		from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
		to: `${StudentNumber}@stgregs.nsw.edu.au`,
		subject: 'Positive Merit Notification',
		html: `Dear ${Student.split(' ')[0]},
		<br>
		<br>
		Congratulations on receiving a positive merit.
		<br>
		<br>
		The College and your teacher has acknowledged you for your fine work and contribution.
		<br>
		Please keep up the good work and don’t forget to show this message to your parents!
		<br>
		<br>
		${formattedStaffName} has recognised your agility in ${Subject || 'class'}.
		<br>
		Agile Domain identified: ${Agility || 'Responsible'}
		<br>
		<br>
		Teacher's Comment: <strong>${Comment || 'No Comment.'}</strong>
		<br>
		<br>
		Regards,
		<br>
		<a href="${REWARDS_URL}">St Greg's Rewards</a>`
	};

	// Send email
	return mailTransport.sendMail(mailOptions, (error, info) => {
		if (!error) return info;
		return error;
	});
});


/**
 * 
 */
exports.MeritHandler = functions.region(REGION).database.ref('/Users/{StudentNumber}/TotalPoints').onUpdate(async (snapshot, context) => {
	const { StudentNumber } = context.params; 

	const studentProfile = await (
		await firebase.database().ref(`/Users/${StudentNumber}`).once('value')
	).val();

	const currentYear = new Date.getFullYear().toString();

	const { Name, YearGroup, TotalAwards, MeritPoints } = studentProfile;
	const YearPoints = studentProfile[currentYear];

	const meritsToGiveOut = Math.floor((YearPoints - MeritPoints) / 25);

	// Does student have enough points to require a merit
	if (!meritsToGiveOut > 0 && !MeritPoints <= 75) return;

	const meritsList = [];
	let lastMerit = null;

	// Calculate which merits to give out
	if ((TotalAwards % 3) == 0) lastMerit = "Maroon Merit";
	if ((TotalAwards % 3) == 1) lastMerit = "Blue Merit";
	if ((TotalAwards % 3) == 2) lastMerit = "White Merit";

	// Determine merits to give out
	for (let i = 1; i <= meritsToGiveOut; i++) {
		if (lastMerit == 'Blue Merit') {
			meritsList.push('White Merit')
			lastMerit = 'White Merit';

		} else if (lastMerit == 'White Merit') {
			meritsList.push('Maroon Merit');
			lastMerit = 'Maroon Merit';

		} else if (lastMerit == 'Maroon Merit') {
			meritsList.push('Blue Merit');
			lastMerit = 'Blue Merit';

		}
	}

	await firebase.database().ref(`/Users/${StudentNumber}`).update({
		TotalAwards: totalAwards + meritsToGiveOut,
		MeritPoints: meritPoints + meritsToGiveOut * 25,
	});

	const meritText = [];

	meritsList.forEach(merit => {
		firebase.database().ref(`Logs/Merits/${currentYear}/${StudentNumber}`).push({
			Name: Name,
			Merit: merit,
			Time: Date.now(),
			Actioned: false,
			StudentNumber: StudentNumber,
			Year: YearGroup,
		});

		meritText.push(`- ${merit}<br>`);
	});

	const coordinatorEmail = `year${YearGroup}coordinator@stgregs.nsw.edu.au`;

	const mailOptions = {
		from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
		to: `${StudentNumber}@stgregs.nsw.edu.au`,
		cc: coordinatorEmail,
		subject: `Merit Award Notification`,
		html: `Hi ${Name.split(' ')[0]},
		<br>
		<br>
		Congratulations, you have earned the following merit awards:
		<br>
		${meritText.join('')}
		<br>
		Regards,
		<br>
		<a href="${REWARDS_URL}">St Greg's Rewards</a>`
	};

	return mailTransport.sendMail(mailOptions, (error, info) => {
		if (!error) return info;
		return error;
	});
});


/**
 * 
 * @param {String} type Custom authentication claim
 * @param {String} uid User ID 
 * @returns If the user has the specified authentication claim
 */
async function isUserOf(uid, type) {
	const { customClaims } = await firebase.auth().getUser(uid);

	return customClaims[type];
}

/**
 * 
 * @param {String} uid User ID 
 * @returns If the user exists
 */
async function isUserValid(uid) {
	return user = await firebase.auth().getUser(uid);
}


/**
 * 
 * @param {String} email Email address
 * @returns Is a students email address
 */
function isEmailStudent(email) {
	return isNaN(email.split('@')[0]);
}


/**
 * 
 * @param {String} uid User ID
 * @param {Object} claims Authentication claims object 
 */
async function setAuthClaims(uid, claims) {
	await firebase.auth().setCustomUserClaims(uid, claims);
}


/**
 * 
 * @param {Object} res Response object from Express endpoint
 * @param {String} error Error message
 */
async function returnError(res, error) {
	res.status(400).json(error);
}


/**
 * 
 */
api.post('/action/redeem', async (req, res) => {
	const { uid, reward } = req.query;

	if (!uid || !reward) return returnError(res, 'Missing parameters');
	if (!isUserValid(uid)) return returnError(res, 'Authentication failed');
	if (!await isUserOf(uid, 'student')) return returnError(res, 'Student only request');

	const rewardsList = require('./rewards.json');
	
	const { email, displayName } = await firebase.auth().getUser(uid);
	const StudentNumber = email.split('@')[0];

	const { YearGroup, Points } = await (
		await firebase.database().ref(`/Users/${StudentNumber}/`).once('value')
	).val();

	// Check if the reward points are for a dynamic item
	// such as the stgregs-cap and change the points value
	if (reward === 'st-gregs-cap') {
		const price = await (
			await firebase.database().ref(`/Items/RewardsPriceLists/Caps/Year${YearGroup}/`).once('value')
		).val();

		rewardsList[reward] = price;
	}

	// Make sure the reward exists and was not modified prior to request
	if (!rewardsList[reward]) return returnError(res, 'Reward name was modified');

	// Make sure the user has enough points to redeem
	if (Points < rewardsList[reward]) return returnError(res, 'Insufficient points');

	// Update student points
	const rewardPrice = parseInt(rewardsList[reward]);

	await firebase.database().ref(`/Users/${StudentNumber}/`).update({
		Points: firebase.database.ServerValue.increment(-rewardPrice)
	});

	// Create reward log
	firebase.database().ref(`/Logs/RedeemedRewards/${StudentNumber}/`).push({
		Time: Date.now(),
		Name: displayName,
		Reward: reward,
		Actioned: false,
		StudentNumber: StudentNumber,
		YearGroup: YearGroup,
		Price: rewardPrice
	});

	// Decrement available caps if chosen
	if (reward === 'st-gregs-cap') {
		await firebase.database().ref(`/Items/AvailableCaps/`).update({
			[`Year${YearGroup}`]: firebase.database.ServerValue.increment(-1)
		});
	}

	// Send email to Baldino
	const mailOptions = {
		from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
		to: 'bvetrano@stgregs.nsw.edu.au',
		subject: `${displayName.split(' ')[0]} has redeemed a reward!`,
		html: `Hi Mr Vetrano,
		<br>
		<br>
		<strong>${displayName} (${StudentNumber})</strong> has redeemed the reward <strong>${reward}</strong>.
		<br>
		<br>
		Let them know when you have actioned their request. </br>
		<a href="mailto:${StudentNumber}@stgregs.nsw.edu.au">${StudentNumber}@stgregs.nsw.edu.au</a>
		<br>
		<br>
		<br>
		Regards,
		<br>
		<a href="${REWARDS_URL}">St Greg's Rewards</a>`
	}

	await mailTransport.sendMail(mailOptions);

	return res.status(200).json('Success');
});


/**
 * 
 */
api.get('/homerooms/:HomeroomID/students', async (req, res) => {
	const { uid } = req.query;
	const { HomeroomID } = req.params;

	if (!HomeroomID || !uid) return returnError(res, 'Missing Parameters');
	if (await isUserOf(uid, 'staff')) return returnError(res, 'Staff Only Request');

	// Get students in specified homeroom
	firebase.database().ref('Users/').orderByChild('HomeRoom').equalTo(HomeroomID).once('value', students => {
		if (!students.val()) return returnError(res, 'No students exist in homeroom');

		const homeroomStudents = [];
		const numberOfStudents = Object.keys(students.val()).length - 1;

		let index = 0;
		
		students.forEach(student => {
			const { StudentNumber, TotalPoints, Name } = student.val();

			// Get last greenstamp award date
			firebase.database().ref(`/Logs/Students/${StudentNumber}/`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value', log => {
				let lastGreenStamp = null;

				if (log.val()) {
					log.forEach(logTime => {
						const { Time } = logTime.val();

						lastGreenStamp = new Date(Time).toString().substring(0, 10);
					});
				}

				const currentYear = new Date().getFullYear().toString();

				homeroomStudents[index] = {
					FirstName: Name.split(' ')[0],
					LastName: Name.substring(Name.indexOf(' ')),
					StudentNumber: StudentNumber,
					TotalPoints: TotalPoints,
					YearPoints: student.val()[currentYear] || 0,
					LastGreenStamp: lastGreenStamp || 'N/A',
				};

				// If there are no more students
				if (index === numberOfStudents) {
					res.status(200).json(homeroomStudents);
				}

				index++;
			});
		});
	});
});


/**
 * 
 */
api.post('/users/set/student', async (req, res) => {
 	try {
		const { uid } = req.query;

		if (!uid) return returnError(res, 'Missing Parameters'); 
	
		await setAuthClaims(uid, { student: true });
	
		res.status(200).json('Success');
	} catch (error) {
		res.status(400).json(error.message);
	}
});


/**
 * 
 */
api.post('/users/set/staff', async (req, res) => {
    try {
		const { uid } = req.query;

		if (!uid) return returnError(res, 'Missing Parameters');

		const { email } = await firebase.auth().getUser(uid);

		if (isEmailStudent(email)) {
			return returnError(res, 'User missing staff requirements');
		}

		await setAuthClaims(uid, { staff: true });

		res.status(200).json('Success');
    } catch (error) {
        res.status(400).json(error.message);
    }
});


/**
 * 
 */
api.get('/users/delete/archived', async (req, res) => {
    try {
		const userID = req.query.uid;

		if (!userID) return returnError(res, 'Missing Parameters');

		const { customClaims: { sysadmin:isSystemAdministrator } } = await firebase.auth().getUser(userID);

		if (!isSystemAdministrator) return returnError(res, 'User must be a system administrator');

		const userList = await (await firebase.auth().listUsers()).users;
		const studentList = Object.keys(await (await firebase.database().ref('/Users/').once('value')).val());

		const deleteUids = [];

		userList.forEach(user => {
			const { email, customClaims, uid } = user;
			const StudentNumber = email.split('@')[0];

			// User has no custom claims. Delete user account to fix issue
			if (!customClaims) return deleteUids.push(uid);

			const isStudent = Object.keys(customClaims).includes('student');

			// Check if the student is in the database. If they aren't, they are most likely archived
			if (isStudent && !studentList.includes(StudentNumber)) deleteUids.push(uid);
		});

		// Delete students who are not present in the database
		await firebase.auth().deleteUsers(deleteUids);

		res.status(200).json(`Sucessfully deleted ${deleteUids.length} user(s).`);
    } catch (error) {
        res.status(400).json(error.message);
    }
});