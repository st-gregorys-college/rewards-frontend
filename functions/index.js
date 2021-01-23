const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');
const express = require('express');
const cors = require('cors');
const ip = require('ip');
require('dotenv').config();

const REWARDS_URL = process.env.REWARDS_URL;
const EMAIL_ADDRESS = process.env.REWARDS_EMAIL_ADDRESS;

let mailTransport = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.REWARDS_EMAIL_ADDRESS,
        pass: process.env.REWARDS_EMAIL_CREDENTIALS,
    },
});

//? ------------------------------------
//?  API ENDPOINT
//? ------------------------------------
const api = express();
const main = express();

// Endpoint configuration
main.use(cors());
main.use('/api/v1/', api);

exports.API = functions.https.onRequest(main);

//?	------------------------------------
//?	 DETERMINE RUNNING ENVIRONMENT
//? ------------------------------------

// Works with private addresses starting with 192. and 10.
if (ip.address().startsWith('10.') || ip.address().startsWith('192.')) {
	const SERVICE_ACCOUNT = require('./serviceAccount.json');
	const PORT = 3000;

	firebase.initializeApp({
		credential: firebase.credential.cert(SERVICE_ACCOUNT),
		databaseURL: 'https://st-gregs-rewards-production-b8e0c.firebaseio.com/',
	});
	
	main.listen(PORT, () => {
		console.clear();
		console.log('\x1b[33m%s\x1b[0m',  `LOCAL DEVELOPMENT ENVIRONMENT ACTIVE. LISTENING ON PORT ${PORT}`);
	});
} else {
	firebase.initializeApp();
}

//? ------------------------------------
//?  SEND PUSH NOTIFICATIONS
//? ------------------------------------
exports.pushNotifications = functions.database.ref('Logs/Students/{studentID}/{pushID}').onWrite(async (snapshot, context) => {
	const pointMod = snapshot.after.val().Points;
    const receivedBy = snapshot.after.val().Staff;
    const reason = snapshot.after.val().Reason;

	try {
		// Get student info
		const student = await firebase.database().ref(`/Users/${context.params.studentID}`).once('value');

		// Check if user has token
		if (student.val().FCMToken == null) return;

		// Setup notification
		const title = 'St Greg\'s Rewards';
		const body = (reason == 'Positive Merit')
			? `You received a ${reason} from ${receivedBy}.`
			: `You received ${pointMod} ${parseInt(pointMod) == 1 ? 'point' : 'points'} from ${receivedBy} for ${reason}`;

		const payload = {
			notification: {
				title: title,
				body: body,
				click_action: REWARDS_URL,
				icon: `${REWARDS_URL}/assets/img/notifications.png`,
			},
		};

		// Send notification
		return await firebase.messaging().sendToDevice(student.val().FCMToken, payload);
	} catch (error) {
		return error;
	}
});

//? ------------------------------------
//?  POSITIVE MERIT EMAILS
//? ------------------------------------
exports.positiveMerits = functions.database.ref('Logs/Students/{studentID}/{pushID}').onWrite(async (snapshot, context) => {
	const logReason = snapshot.after.val().Reason
	
	// Is log a positive merit
	if (!logReason == 'Positive Merit') return;

	const receivedBy = snapshot.after.val().Staff;
	const studentNumber = snapshot.after.val().StudentNumber;
	const subject = snapshot.after.val().Subject || 'Not Recorded';
	const teacherComment = snapshot.after.val().Comment;
	const firstName = snapshot.after.val().Name.split(' ')[0];

	// Create email template
	const mailOptions = {
		from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
		to: `${studentNumber}@stgregs.nsw.edu.au`,
		subject: 'Positive Merit Notification',
		html: `Dear ${firstName},
		</br>
		</br>
		<strong>${receivedBy}</strong> has recognised your positive efforts in <strong>${subject}</strong>.
		</br>
		</br>
		Teacher's comment:
		</br>
		</strong>${teacherComment}</strong>
		</br>
		</br>
		Regards,
		</br>
		<a href="${REWARDS_URL}">St Greg's Rewards</a>`
	};

	// Send email
	return mailTransport.sendMail(mailOptions, (error, info) => {
		if (!error) return info;
		return error;
	});
});


//? ------------------------------------
//?  SEND MERIT NOTIFICATIONS
//? ------------------------------------
exports.meritNotifications = functions.database.ref('/Users/{studentID}/TotalPoints').onUpdate(async (snapshot, context) => {
    const studentID = context.params.studentID;

	// Get student info
	const student = await firebase.database().ref(`/Users/${studentID}`).once('value');

	const studentName = student.val().Name;
	const firstName = studentName.substring(0, studentName.indexOf(' '));
	const yearGroup = student.val().YearGroup;

	const yearPoints = student.val()[new Date().getFullYear()];
	const totalAwards =  student.val().TotalAwards;
	const meritPoints = student.val().MeritPoints;

	const meritsToGiveOut = Math.floor(yearPoints - meritPoints / 25);
	const coordinatorEmail = `year${yearGroup}coordinator@stgregs.nsw.edu.au`;

	// Does student need a merit
	if (!meritsToGiveOut > 0 && !meritPoints <= 75) return;

	const meritsList = [];
	let lastMerit = null;

	// Calculate which merits to give out
	if ((totalAwards % 3) == 0) lastMerit = "Maroon Merit";
	if ((totalAwards % 3) == 1) lastMerit = "Blue Merit";
	if ((totalAwards % 3) == 2) lastMerit = "White Merit";

	// Determine merits to give out
	for (let i = 1; i <= meritsToGiveOut; i++) {
		if (lastMerit == 'Blue Merit')
			return meritsList.push('White Merit'), lastMerit = 'White Merit';

		if (lastMerit == 'White Merit')
			return meritsList.push('Maroon Merit'), lastMerit = 'Maroon Merit';
			
		if (lastMerit == 'Maroon Merit')
			return meritsList.push('Blue Merit'), lastMerit = 'Blue Merit';
	}

	try {
		// Update merit point totals
		await firebase.database().ref(`/Users/${studentID}`).update({
			TotalAwards: totalAwards + meritsToGiveOut,
			MeritPoints: meritPoints + meritsToGiveOut * 25,
		});

		// TODO: Make single object containing all merits and push once
		let meritText = '';

		// Add merits to database
		meritsList.forEach(merit => {
			firebase.database().ref(`Logs/Merits/${studentID}`).push({
				Name: studentName,
				Merit: merit,
				Time: Date.now(),
				Actioned: false,
				StudentNumber: studentID,
			});

			meritText += `- ${merit}</br>`;
		});

		const mailOptions = {
			from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
			to: `${studentID}@stgregs.nsw.edu.au`,
			cc: coordinatorEmail,
			subject: `Merit Award Notification`,
			html: `Hi ${firstName},
			</br>
			</br>
			Congratulations, you have earned the following merit awards:
			</br>
			${meritText}
			</br>
			Regards,
			</br>
			<a href="${REWARDS_URL}">St Greg's Rewards</a>`
		};

		return await mailTransport.sendMail(mailOptions);
	} catch (error) {
		console.error(error.message);
	}
});

async function isStudent(studentNumber) {
	const user = await admin.auth().getUserByEmail(studentNumber + EMAIL_ADDRESS);

	return user.customClaims['student'];
}

function validAuth(headers) {
	const authHeaders = headers.authorization;

	// Invalid auth header
	if (!authHeaders) return false;
	if (!authHeaders.startsWith('Bearer ')) return false;

	return true;
}

async function validUser(headers, username) {
	const uid = headers.authorization.split('Bearer ')[1];

	// Check uid against firebase auth
	const user = await firebase.auth().getUser(uid);
	const studentNumber = user.email.split('@')[0];

	// Invalid user
	if (!user) return false;
	if (studentNumber != username) return false;

	return true;
}

async function returnError(res, error) {
	console.error(error || 'An Unexpected Error Occurred');
	res.status(400).send(error || 'An Unexpected Error Occurred');
}

//? ------------------------------------
//?  GET API VERSION
//? ------------------------------------
api.get('/version', (req, res) => {
    try {
		res.status(200).send('Version 6.7.3');
    } catch (error) {
		console.error(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  SEND SECURITY ALERT
//? ------------------------------------
api.post('/action/securityalert', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const alertReason = req.query.reason;
		
		if (!originUser || !alertReason) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!await validUser(req.headers, originUser)) return res.status(400).send('Error');

		const mailOptions = {
			from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
			to: '63895@stgregs.nsw.edu.au',
			subject: `Rewards Security Alert`,
			html: `A security alert has been triggered!
			</br>
			</br>
			<strong>User: </strong>${originUser}
			</br>
			<strong>Reason: </strong>${alertReason}
			</br>
			</br>
			Regards,
			</br>
			<a href="${REWARDS_URL}">St Greg's Rewards</a>`
		};
	
		await mailTransport.sendMail(mailOptions);

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  REDEEM REWARDS
//? ------------------------------------
api.post('/action/redeemreward', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const reward = req.query.reward;

		if (!originUser || !reward) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (!await isStudent(originUser)) return returnError(res, 'Students Only Request');
		if (!await validUser(req.headers, originUser)) return returnError(res, 'Authentication mismatch');

		// Get user display name, points and rewards cost list
		const { displayName: userName } = await firebase.auth().getUser(req.headers.authorization.split('Bearer ')[1]);
		const firstName = userName.substring(0, userName.indexOf(' '));
		const userPoints = await firebase.database().ref(`/Users/${originUser}/Points`).once('value');
		const rewardsList = require('./rewards.json');

		// Make sure user has enough points to purchase reward
		if (userPoints.val() < rewardsList[reward]) return returnError(res, 'Not Enough Points');

		// Update users points
		await firebase.database().ref(`/Users/${originUser}/`).update({ Points: userPoints.val() - rewardsList[reward] });

		// Create reward log
		firebase.database().ref(`Logs/RedeemedRewards/${originUser}`).push({
			Time: Date.now(),
			Name: userName,
			Reward: reward,
			Actioned: false,
		});

		const mailOptions = {
			from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
			to: '63895@stgregs.nsw.edu.au',
			subject: `${firstName} has redeemed a reward!`,
			html: `Hi Mr Vetrano,
			</br>
			</br>
			<strong>${userName} (${originUser})</strong> has redeemed the reward <strong>${reward}</strong>.
			</br>
			</br>
			Let them know when you have actioned their request. </br>
			<a href="mailto:${originUser}@stgregs.nsw.edu.au">${originUser}@stgregs.nsw.edu.au</a>
			</br>
			</br>
			</br>
			Regards,
			</br>
			<a href="${REWARDS_URL}">St Greg's Rewards</a>`
		}

		await mailTransport.sendMail(mailOptions);

		res.status(200).send('Success');
    } catch (error) {
        returnError(res, error.message);
    }
});

//TODO: REFACTOR THIS CODE
//? ------------------------------------
//?  GET HOMEROOM STUDENTS
//? ------------------------------------
api.get('/homerooms/:homeroomID/students', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const homeroomID = req.params.homeroomID;

		if (!originUser || !homeroomID) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (await isStudent(originUser)) return returnError(res, 'Staff Only Request');
		if (!await validUser(req.headers, originUser)) returnError(res, 'Authentication Mismatch');
	
		// Get students in particular homeroom
		firebase.database().ref('/Users/').orderByChild('HomeRoom').equalTo(homeroomID).once('value', students => {
			var homeroomStudents = [];

			// Make sure students exist
			if (students.val()) {

				var index = 0;
				var studentListLength = Object.keys(students.val()).length - 1;

				// Iterate through all students
				students.forEach(student => {
					const FirstName = student.val().Name.substring(0, student.val().Name.indexOf(' '));
					const LastName = student.val().Name.substring(student.val().Name.indexOf(' '), student.val().Name.length);
					const StudentNumber = student.val().StudentNumber;
					const TotalPoints = student.val().TotalPoints;

					firebase.database().ref(`Logs/Students/${StudentNumber}`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value', log => {
						var lastGreenStampTime = '';

						if (log.val()) {
							log.forEach(logTime => {
								lastGreenStampTime = logTime.val().Time.substring(0, 10);
							});
						} else {
							lastGreenStampTime = null;
						}

						homeroomStudents[index] = {
							FirstName: FirstName,
							LastName: LastName,
							StudentNumber: StudentNumber,
							TotalPoints: TotalPoints,
							LastGreenStamp: (lastGreenStampTime) ? lastGreenStampTime : 'N/A',
						};

						// If there are no more students
						if (index == studentListLength) {
							res.status(200).send(homeroomStudents);
						}

						index++;
					});
				});
			} else {
				returnError(res, 'No students exist in homeroom');
			}
		});
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  SET USER AUTHENTICATION CLAIMS
//? ------------------------------------
api.post('/user/set/student', async (req, res) => {
    try {
		const userID = req.query.uid;

		if (!userID) return returnError(res, 'Missing Parameters'); 

		await firebase.auth().setCustomUserClaims(userID, {
			student: true
		});

		res.status(200).send('Success');
    } catch (error) {
		console.error(error);
        res.status(400).send('Error');
    }
});

api.post('/user/set/staff', async (req, res) => {
    try {
		const userID = req.query.uid;

		if (!userID) return returnError(res, 'Missing Parameters');

		await firebase.auth().setCustomUserClaims(userID, {
			staff: true
		});

		res.status(200).send('Success');
    } catch (error) {
		console.error(error);
        res.status(400).send('Error');
    }
});

api.post('/user/set/sysadmin', async (req, res) => {
    try {
		const userID = req.query.uid;

		if (!userID) return returnError(res, 'Missing Parameters');

		await firebase.auth().setCustomUserClaims(userID, {
			staff: true,
			admin: true,
			yearco: true,
			sysadmin: true
		});

		res.status(200).send('Success');
    } catch (error) {
		console.error(error);
        res.status(400).send('Error');
    }
});