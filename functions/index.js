const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const STUDENT_MATCH = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const REWARDS_URL = process.env.REWARDS_URL;
const EMAIL_ADDRESS = process.env.REWARDS_EMAIL_ADDRESS;

let mailTransport = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.REWARDS_EMAIL_ADDRESS,
        pass: process.env.REWARDS_EMAIL_CREDENTIALS,
    },
});

//! --------------------------------------------------------------------------------
//? Development Database: https://st-gregs-rewards-production-b8e0c.firebaseio.com/
//? Production Database: https://st-gregs-rewards-production.firebaseio.com

// const serviceAccount = require('./serviceAccount.json');

// firebase.initializeApp({
// 	credential: firebase.credential.cert(serviceAccount),
// 	databaseURL: 'https://st-gregs-rewards-production-b8e0c.firebaseio.com/',
// });
//! --------------------------------------------------------------------------------

firebase.initializeApp(); // Service account not required for production deplyoyment

//? ------------------------------------
//?  SEND PUSH NOTIFICATIONS
//? ------------------------------------
exports.pushNotifications = functions.database.ref('Logs/Students/{studentID}/{pushID}').onWrite(async (snapshot, context) => {
	const pointMod = snapshot.after.val().Points;
    const receivedBy = snapshot.after.val().Staff;
    const reason = snapshot.after.val().Reason;

	try {
		// Get student info
		const student = await firebase.database().ref(`Users/Students/${context.params.studentID}`).once('value');

		// Check if user has token
		if (student.val().fcmToken == null) return;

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
		return await firebase.messaging().sendToDevice(student.val().fcmToken, payload);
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
	const teacherComment = snapshot.after.val().TeacherComment;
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
exports.meritNotifications = functions.database.ref('Users/Students/{studentID}/TotalPoints').onUpdate(async (snapshot, context) => {
    const studentID = context.params.studentID;

	// Get student info
	const student = await firebase.database().ref(`Users/Students/${studentID}`).once('value');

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
	const lastMerit = null;

	// Calculate which merits to give out
	if ((totalAwards % 3) == 0) lastMerit = "Maroon Merit";
	if ((totalAwards % 3) == 1) lastMerit = "Blue Merit";
	if ((totalAwards % 3) == 2) lastMerit = "White Merit";

	// Determine merits to give out
	for (let i = 1; i <= numberOfMeritsToGiveOut; i++) {
		if (lastMerit == 'Blue Merit')
			return meritsList.push('White Merit'), lastMerit = 'White Merit';

		if (lastMerit == 'White Merit')
			return meritsList.push('Maroon Merit'), lastMerit = 'Maroon Merit';
			
		if (lastMerit == 'Maroon Merit')
			return meritsList.push('Blue Merit'), lastMerit = 'Blue Merit';
	}

	try {
		// Update merit point totals
		await firebase.database().ref(`Users/Students/${studentID}`).update({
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
				Time: new Date(new Date().getTime() + 10 * 3600 * 1000).toString().replace( / GMT$/, "" ).substring(0, 24),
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

//? ------------------------------------
//?  API ENDPOINT
//? ------------------------------------
const api = express();
const main = express();

// Endpoint configuration
main.use(cors());
main.use('/api/v1/', api);

//! -----------------------------------------------------------
// main.listen(3000, () => {
// 	console.log('HTTP Endpoint Listening on Port 3000');
// });
//! -----------------------------------------------------------

exports.API = functions.https.onRequest(main);

function isStudent(username) {
	if (!STUDENT_MATCH.includes(username.substring(0, 1))) {
		return false;
	} else {
		return true;
	}
}

async function isAdmin(username) {
	const isAdmin = (await firebase.database().ref(`Users/Staff/${username}/isAdministrator`).once('value')).val();

	if (!isAdmin) {
		return false;
	} else {
		return true;
	}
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
	console.error(error || 'An Unexpected Error Occured');
	res.status(400).send(error || 'An Unexpected Error Occured');
}

//? ------------------------------------
//?  GET API VERSION
//? ------------------------------------
api.get('/version', (req, res) => {
    try {
		res.status(200).send('Version 6.7.2');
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
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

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
		if (!isStudent(originUser)) return returnError(res, 'Students Only Request');
		if (! await validUser(req.headers, originUser)) return returnError(res, 'Authentication mismatch');

		// Get user display name, points and rewards cost list
		const { displayName: userName } = await firebase.auth().getUser(req.headers.authorization.split('Bearer ')[1]);
		const firstName = userName.substring(0, userName.indexOf(' '));
		const userPoints = await firebase.database().ref(`Users/Students/${originUser}/Points`).once('value');
		const rewardsList = require('./rewards.json');

		// Make sure user has enough points to purchase reward
		if (userPoints.val() < rewardsList[reward]) return returnError(res, 'Not Enough Points');

		// Update users points
		await firebase.database().ref(`Users/Students/${originUser}/`).update({ Points: userPoints.val() - rewardsList[reward] });

		// Create reward log
		firebase.database().ref(`Logs/RedeemedRewards/${originUser}`).push({
			Time: new Date(new Date().getTime() + 10 * 3600 * 1000).toString().replace( / GMT$/, "" ).substring(0, 24),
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

//? ------------------------------------
//?  UPDATE LAST VISITED TIME
//? ------------------------------------
api.post('/user/time', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const time = req.query.time;
		
		if (!originUser || !time) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (! await validUser(req.headers, originUser)) returnError(res, 'Authentication Mismatch');
		
		if (!isStudent(originUser))
			return firebase.database().ref(`Users/Staff/${originUser}`).update({ lastLogon: time }),
			res.status(200).send('Success');

		if (isStudent(originUser))
			return firebase.database().ref(`Users/Students/${originUser}`).update({ lastLogon: time }),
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
		if (isStudent(originUser)) return returnError(res, 'Staff Only Request');
		if (! await validUser(req.headers, originUser)) returnError(res, 'Authentication Mismatch');
	
		// Get students in homeroom
		const homeroomStudents = await firebase.database().ref(`Users/Students`).orderByChild('HomeRoom').equalTo(homeroomID).once('value');

		// Make sure there are students in the homeroom
		if (!homeroomStudents.val()) return returnError(res, 'Invalid Homeroom');

		var studentList = [];
		
		let index = 0;
		let studentListLength = Object.keys(homeroomStudents.val()).length - 1;

		// Iterate through all students
		homeroomStudents.forEach(async student => {
			const FirstName = student.val().Name.split(' ')[0];
			const LastName = student.val().Name.substring(student.val().Name.indexOf(' '));
			const StudentNumber = student.val().StudentNumber;
			const TotalPoints = student.val().TotalPoints;

			const lastGreenStamp = await firebase.database().ref(`Logs/Students/${StudentNumber}`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value');

			let lastGreenStampTime = lastGreenStamp.val() ? lastGreenStamp.val()[Object.keys(lastGreenStamp.val())[0]].Time.substring(0, 10) : 'N/A';

			studentList[index] = {
				FirstName: FirstName,
				LastName: LastName,
				StudentNumber: StudentNumber,
				TotalPoints: TotalPoints,
				LastGreenStamp: lastGreenStampTime,
			};

			// If there are no more students
			if (index == studentListLength) return res.status(200).send(studentList);

			index++;
		});
    } catch (error) {
		returnError(res, error.message);
    }
});

// //? ------------------------------------
// //?  GET RECENT POINTS
// //? ------------------------------------
// api.get('/points/recent', async (req, res) => {
//     try {
// 		const originUser = req.query.originUser;
// 		const numberOfRecords = req.query.records;
		
// 		if (!originUser || !numberOfRecords) return res.status(400).send('Error');
// 		if (!validAuth(req.headers)) return res.status(400).send('Error');
// 		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
// 		const studentLogs = await (await firebase.database().ref(`Logs/Students/${originUser}`).limitToLast(numberOfRecords).once('value')).val();
// 		const logItems = [];

// 		studentLogs.map(log => {
// 			const staffUsername = `${log.Staff.substring(0, 1).toUpperCase()} ${log.Staff.substring(1, 2).toUpperCase()}${log.Staff.substring(2).toLowerCase()}`;
// 			const reason = log.Reason == 'Green Stamp' ? `${log.Reason} x${log.Points}` : log.Reason;

// 			const day = log.val().Time.substring(8, 10);
// 			const month = log.val().Time.substring(4, 7);
// 			const shortTime = convertTime(log.val().Time.substring(16, 21));
// 			const fullTime = `${day} ${month} - ${shortTime}`;

// 			logItems.push({
// 				Staff: staffUsername,
// 				Reason: reason,
// 				Time: fullTime,
// 			});
// 		});

// 		res.status(200).send(logItems);
//     } catch (error) {
// 		console.log(error);
//         res.status(400).send('Error');
//     }
// });

//? ------------------------------------
//?  GET RECENT POINTS DISTRIBUTION
//? ------------------------------------
api.get('/points/distribution', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		
		if (!originUser) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (! await validUser(req.headers, originUser)) return returnError(res, 'Authentication Mismatch');
		
		const studentLogs = await firebase.database().ref(`Logs/Students/${originUser}`).once('value');
		let pointsDistribution = { greenStamps: 0, positiveMerits: 0, other: 0 };

		if (!studentLogs.val()) return returnError(res, 'No Logs Returned');
		
		studentLogs.forEach(log => {
			if (log.val().Reason == 'Green Stamp') pointsDistribution.greenStamps += parseInt(log.val().Points);
			if (log.val().Reason == 'Positive Merit') pointsDistribution.positiveMerits += parseInt(log.val().Points);
			
			pointsDistribution.other += Math.floor(parseFloat(log.val().Points));
		});

		res.status(200).send(pointsDistribution);
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  GET YEAR GROUP TOTALS
//? ------------------------------------
api.get('/points/yeargroups', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		
		if (!originUser) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (! await validUser(req.headers, originUser)) return returnError(res, 'Authentication Mismatch');
		
		const students = await firebase.database().ref(`Users/Students`).once('value');
		let yearGroupTotals = { Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0 };

		if (!students.val()) return returnError(res, 'No Students Returned');

		students.forEach(student => {
			yearGroupTotals[`Year${student.val().YearGroup}`] += Math.floor(parseFloat(student.val().TotalPoints));
		});

		res.status(200).send(yearGroupTotals);
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  UPDATE MESSAGING TOKEN
//? ------------------------------------
api.post('/user/token', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const token = req.query.token;
		
		if (!originUser || !token) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isStudent(originUser)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
		// Update user's messaging token
		await firebase.database().ref(`Users/Students/${originUser}`).update({ fcmToken: token });

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  ENABLE/DISABLE USER ACCOUNT
//? ------------------------------------
api.post('/user/disable', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const disableUser = req.query.disableUser;
		
		if (!originUser || !disableUser) returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		if (isStudent(disableUser))
			return await firebase.database().ref(`Users/Students/${disableUser}`).update({ disabled: true }),
			res.status(200).send('Success');

		if (!isStudent(disableUser))
			return await firebase.database().ref(`Users/Staff/${disableUser}`).update({ disabled: true }),
			res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/enable', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const enableUser = req.query.enableUser;
		
		if (!originUser || !enableUser) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		if (isStudent(enableUser))
			return await firebase.database().ref(`Users/Students/${enableUser}/disabled`).remove(),
			res.status(200).send('Success!');

		if (!isStudent(enableUser))
			return await firebase.database().ref(`Users/Staff/${enableUser}/disabled`).remove(),
			res.status(200).send('Success!');
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  ADD/REMOVE USERS TO GROUPS
//? ------------------------------------
api.post('/user/administrator/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.admin;

		if (!originUser || !userToChange) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}`).update({ isAdministrator: true });

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/administrator/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.admin;

		if (!originUser || !userToChange) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/isAdministrator`).remove();

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/yearcoordinator/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.yearCoordinator;
		const yearLevel = req.query.yearGroup;

		if (!originUser || !userToChange || !yearLevel) return returnError(res, 'Missing Parameters');
		if (!isNaN(yearLevel)) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}`).update({ YearCoordinator: yearLevel });

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/yearcoordinator/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.yearCoordinator;

		if (!originUser || !userToChange) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/YearCoordinator`).remove();

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/studentservices/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.studentServices;

		if (!originUser || !userToChange) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/`).update({ StudentServices: true });

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

api.post('/user/studentservices/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.studentServices;

		if (!originUser || !userToChange) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (! await isAdmin(originUser)) return returnError(res, 'Admin Only Request');
		if (isStudent(userToChange)) return returnError(res, 'Student Only Request');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/StudentServices`).remove();

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

//? ------------------------------------
//?  ACTION AWARD
//? ------------------------------------
api.post('/action/meritaward', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const actionUser = req.query.actionUser;
		const meritID = req.query.meritID;

		if (!originUser || !actionUser || !meritID) return returnError(res, 'Missing Parameters');
		if (!validAuth(req.headers)) return returnError(res, 'Authentication Failed');
		if (isStudent(originUser)) return returnError(res, 'Staff Only Request');
		if (! await validUser(req.headers, originUser)) return returnError(res, 'Authentication Mismatch');

		await firebase.database().ref(`Logs/Merits/${actionUser}/${meritID}`).update({ Actioned: true });

		res.status(200).send('Success');
    } catch (error) {
		returnError(res, error.message);
    }
});

// ! -----------------------------------
// !	CUSTOM USER CLAIMS
// ! -----------------------------------
