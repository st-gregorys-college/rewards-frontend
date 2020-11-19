const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');
const express = require('express');
const fs = require('fs').promises;
const cors = require('cors');
require('dotenv').config();

const STUDENT_MATCH = ["5", "6" ,"7"];
const REWARDS_URL = process.env.REWARDS_URL;
const EMAIL_ADDRESS = process.env.REWARDS_EMAIL_ADDRESS;

let mailTransport = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.REWARDS_EMAIL_ADDRESS,
        pass: process.env.REWARDS_EMAIL_CREDENTIALS,
    },
});

const serviceAccount = require('./serviceAccount.json');

firebase.initializeApp({
	credential: firebase.credential.cert(serviceAccount),
	databaseURL: 'https://st-gregs-rewards-production.firebaseio.com',
});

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
	const subject = snapshot.after.val().Subject;
	const teacherComment = snapshot.after.val().TeacherComment;
	const firstName = snapshot.after.val().StudentName.substring(0, snapshot.after.val().StudentName.indexOf(' '));

	// Format subject
	subject == '' ? subject == 'Not Recorded' : null;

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

	const yearPoints = student.val()[new Date.getFullYear];
	const totalAwards =  student.val().TotalAwards;
	const meritPoints = student.val().MeritPoints;

	const meritsToGiveOut = Math.floor(yearPoints - meritPoints / 25);
	const coordinatorEmail = `year${yearGroup}coordinator@stgregs.nsw.edu.au`;

	// Does student need a merit
	if (!meritsToGiveOut > 0 && !meritPoints <=75) return;

	const meritsList = [];
	const lastMerit = null;

	// Calculate which merits to give out
	if ((totalAwards % 3) == 0) lastMerit = "Maroon Merit";
	if ((totalAwards % 3) == 1) lastMerit = "Blue Merit";
	if ((totalAwards % 3) == 2) lastMerit = "White Merit";

	// Determine merits to give out
	for (let i = 1; i <= numberOfMeritsToGiveOut; i++) {
		if (lastMerit == 'Blue Merit') return
			meritsList.push('White Merit');
			lastMerit = 'White Merit';

		if (lastMerit == 'White Merit') return
			meritsList.push('Maroon Merit');
			lastMerit = 'Maroon Merit';
			
		if (lastMerit == 'Maroon Merit') return
			meritsList.push('Blue Merit');
			lastMerit = 'Blue Merit';
	}

	// Update merit point totals
	await firebase.database().ref(`Users/Students/${studentID}`).update({
		TotalAwards: totalAwards + meritsToGiveOut,
		MeritPoints: meritPoints + meritsToGiveOut * 25,
	});

	// TODO: Make single object containing all merits and push once
	let meritText = '';

	// Add merits to database
	meritsList.forEach(async merit => {
		await firebase.database().ref(`Logs/Merits/${studentID}`).push({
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

	return mailTransport.sendMail(mailOptions, (error, info) => {
		if (!error) return info;
		return error;
	});
});


//? ------------------------------------
//?  CONVERT 24 TO 12 HOUR TIME
//? ------------------------------------
function convertTime(time) {
    time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  
    if (time.length > 1) {
      time = time.slice(1);
      
      time[5] = + time[0] < 12 ? ' AM' : ' PM';
      time[0] = + time[0] % 12 || 12;
    }
    
    return time.join ('');
}


//? ------------------------------------
//?  API ENDPOINT
//? ------------------------------------
const api = express();
const main = express();

// Endpoint configuration
main.use(cors());
main.use('/api/v1', api);
main.set('Allow-Control-Allow-Origin', '*');

//! Local API Testing
// main.listen(3000, () => {
// 	console.log('HTTP Endpoint Listening on Port 3000');
// });

exports.webApi = functions.region('australia-southeast1').https.onRequest(main);

//! TESTING API ENDPOINT
api.get('/testing', (req, res) => {
    try {
		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

function isStudent(username) {
	if (!STUDENT_MATCH.includes(username.substring(0, 1))) return false;
	
	return true;
}

async function isAdmin(username) {
	const isAdmin = (await firebase.database().ref(`Users/Staff/${username}/isAdministrator`).once('value')).val();

	if (!isAdmin) return false;

	return true;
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

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  REDEEM REWARDS
//? ------------------------------------
api.post('/action/redeemreward', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const reward = req.query.reward;

		if (!originUser || !reward) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isStudent(originUser)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		// Get user display name, points and rewards cost list
		const { displayName: userName } = await firebase.auth().getUser(originUser);
		const firstName = userName.substring(0, userName.indexOf(' '));
		const userPoints = await firebase.database().ref(`Users/Students/${originUser}/Points`).once('value');
		const rewardsList = await fs.readFile('rewards.json');

		// Update users points
		await firebase.database().ref(`Users/Students/${originUser}`).update({ Points: parseInt(userPoints) - parseInt(rewardsList[reward]) });

		// Create reward log
		await firebase.database().ref(`Logs/RedeemedRewards/${originUser}`).push({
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

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  UPDATE LAST VISITED TIME
//? ------------------------------------
api.post('/user/time', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const time = req.query.time;
		
		if (!originUser || !time) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
		if (!isStudent(originUser)) return
			firebase.database().ref(`Users/Staff/${originUser}`).update({ lastLogon: time });
			res.status(200);

		if (isStudent(originUser)) return
			firebase.database().ref(`Users/Students/${originUser}`).update({ lastLogon: time });
			res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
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

		if (!originUser || !homeroomID) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (isStudent(originUser)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
	
		// Get students in homeroom
		const homeroomStudents = await firebase.database().ref(`Users/Students`).orderByChild('HomeRoom').equalTo(homeroomID).once('value');

		// Make sure there are students in the homeroom
		if (!homeroomStudents.val()) return res.status(400).send('Error');

		// Get students in particular homeroom
		firebase.database().ref('Users/Students/').orderByChild('HomeRoom').equalTo(homeroomID).once('value', students => {
			var homeroomStudents = [];

			// Check if homeroom contains students
			if (!students.val()) return res.status(400).send('Error');
			
			let index = 0;
			let studentListLength = Object.keys(students.val()).length - 1;

			// Iterate through all students
			students.forEach(student => {
				const FirstName = student.val().Name.split(' ')[0];
				const LastName = student.val().Name.substring(student.val().Name.indexOf(' '));
				const StudentNumber = student.val().StudentNumber;
				const TotalPoints = student.val().TotalPoints;

				firebase.database().ref(`Logs/Students/${StudentNumber}`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value', log => {
					let lastGreenStampTime = log.val() ? log.val()[Object.keys(log.val())[0]].Time.substring(0, 10) : 'N/A';

					homeroomStudents[index] = {
						FirstName: FirstName,
						LastName: LastName,
						StudentNumber: StudentNumber,
						TotalPoints: TotalPoints,
						LastGreenStamp: lastGreenStampTime,
					};

					// If there are no more students
					if (index == studentListLength) {
						res.status(200).send(homeroomStudents);
					}

					index++;
				});
			});
		});
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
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
		
		if (!originUser) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
		// Add up types of points
		const studentLogs = await firebase.database().ref(`Logs/Students/${originUser}`).once('value');
		let pointsDistribution = { greenStamps: 0, positiveMerits: 0, other: 0 };

		studentLogs.forEach(log => {
			if (log.val().Reason == 'Green Stamp') pointsDistribution.greenStamps += parseInt(log.val().Points);
			if (log.val().Reason == 'Positive Merit') pointsDistribution.positiveMerits += parseInt(log.val().Points);
			
			pointsDistribution.other += Math.floor(parseFloat(log.val().Points));
		});

		res.status(200).send(pointsDistribution);
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  GET YEAR GROUP TOTALS
//? ------------------------------------
api.get('/points/yeargroups', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		
		if (!originUser) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
		const students = await firebase.database().ref(`Users/Students`).once('value');
		let yearGroupTotals = { Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0 };

		students.forEach(student => {
			yearGroupTotals[`Year${student.val().YearGroup}`] += Math.floor(parseFloat(student.val().TotalPoints));
		});

		res.status(200).send(yearGroupTotals);
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  UPDATE MESSAGING TOKEN
//? ------------------------------------
api.post('/user/token', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const token = req.query.token;
		
		if (!originUser || !token) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isStudent(originUser)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');
		
		// Update user's messaging token
		await firebase.database().ref(`Users/Students/${originUser}`).update({ fcmToken: token });

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  ENABLE/DISABLE USER ACCOUNT
//? ------------------------------------
api.post('/user/disable', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const disableUser = req.query.disableUser;
		
		if (!originUser || !disableUser) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		if (isStudent(disableUser)) return
			await firebase.database().ref(`Users/Students/${disableUser}`).update({ disabled: true });
			res.status(200).send('Success!');

		if (!isStudent(disableUser)) return
			await firebase.database().ref(`Users/Staff/${disableUser}`).update({ disabled: true });
			res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/enable', async (req, res) => {
    try {
        const originUser = req.query.originUser;
		const enableUser = req.query.enableUser;
		
		if (!originUser || !enableUser) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		if (isStudent(enableUser)) return
			await firebase.database().ref(`Users/Students/${enableUser}/disabled`).remove();
			res.status(200);

		if (!isStudent(enableUser)) return
			await firebase.database().ref(`Users/Staff/${enableUser}/disabled`).remove();
			res.status(200);
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

//? ------------------------------------
//?  ADD/REMOVE USERS TO GROUPS
//? ------------------------------------
api.post('/user/administrator/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.admin;

		if (!originUser || !userToChange) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}`).update({ isAdministrator: true });

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/administrator/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.admin;

		if (!originUser || !userToChange) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/isAdministrator`).remove();

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/yearcoordinator/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.yearCoordinator;
		const yearLevel = req.query.yearGroup;

		if (!originUser || !userToChange || !yearLevel) return res.status(400).send('Error');
		if (!isNaN(yearLevel)) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}`).update({ YearCoordinator: yearLevel });

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/yearcoordinator/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.yearCoordinator;

		if (!originUser || !userToChange) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (!isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/YearCoordinator`).remove();

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/studentservices/add', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.studentServices;

		if (!originUser || !userToChange) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/`).update({ StudentServices: true });

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

api.post('/user/studentservices/remove', async (req, res) => {
    try {
		const originUser = req.query.originUser;
		const userToChange = req.query.studentServices;

		if (!originUser || !userToChange) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (! await isAdmin(originUser)) return res.status(400).send('Error');
		if (isStudent(userToChange)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Users/Staff/${userToChange}/StudentServices`).remove();

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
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

		if (!originUser || !actionUser || !meritID) return res.status(400).send('Error');
		if (!validAuth(req.headers)) return res.status(400).send('Error');
		if (isStudent(originUser)) return res.status(400).send('Error');
		if (! await validUser(req.headers, originUser)) return res.status(400).send('Error');

		await firebase.database().ref(`Logs/Merits/${actionUser}/${meritID}`).update({ Actioned: true });

		res.status(200).send('Success!');
    } catch (error) {
		console.log(error);
        res.status(400).send('Error');
    }
});

// ! -----------------------------------
// !	CUSTOM USER CLAIMS
// ! -----------------------------------
