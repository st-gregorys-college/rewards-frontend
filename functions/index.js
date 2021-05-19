const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');
const express = require('express');
const cors = require('cors');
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
const SERVICE_ACCOUNT = require('./serviceAccount.json');
const PORT = 3000;

firebase.initializeApp({
	credential: firebase.credential.cert(SERVICE_ACCOUNT),
	databaseURL: 'https://st-gregs-rewards-production.firebaseio.com/',
});

main.listen(PORT, () => {
	console.clear();
	console.log('\x1b[33m%s\x1b[0m',  `LOCAL DEVELOPMENT ENVIRONMENT ACTIVE. LISTENING ON PORT ${PORT}`);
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
	if (!logReason == 'Positive Merit') return console.log(`Log is for a ${logReason} for student ${snapshot.after.val().StudentNumber}. Exiting function.`);

	const sendEmail = snapshot.after.val().Email;

	if (!sendEmail) return console.log(`Send email is false for student ${snapshot.after.val().StudentNumber}. Exiting function.`); 

	console.log(`Email will be sent to ${snapshot.after.val().StudentNumber}. Name ${snapshot.after.val().Student}.`)

	const studentNumber = snapshot.after.val().StudentNumber;
	const subject = snapshot.after.val().Subject || 'class';
	const teacherComment = "</br></br>Teacher's comment: " + snapshot.after.val().Comment || '';
	const studentName = snapshot.after.val().Student;
	const firstName = studentName.substring(0, studentName.indexOf(' '));
	const agility = snapshot.after.val().Agility || 'Responsible';
	const staff = snapshot.after.val().Staff;
	let receivedBy = `${staff[0].toUpperCase()} ${staff[1].toUpperCase() + staff.substring(2)}`;

	// Format staff name is last name starts with Mc or O'.
	if(staff.substring(1,3) == 'mc') receivedBy = `${staff[0].toUpperCase()} ${staff[1].toUpperCase() + staff[2] + staff[3].toUpperCase() + staff.substring(4)}`;
    if(staff == 'mobrien' || staff == 'boflynn') receivedBy = `${staff[0].toUpperCase()} ${staff[1].toUpperCase() + "'" + staff[2].toUpperCase() + staff.substring(3)}`;
    
	console.log(`Email will be sent to ${studentNumber} for ${subject} from ${staff}.`)

	// Create email template
	const mailOptions = {
		from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
		to: `${studentNumber}@stgregs.nsw.edu.au`,
		subject: 'Positive Merit Notification',
		html: `Dear ${firstName},
		</br>
		</br>
		Congratulations on receiving a positive merit.
		</br>
		</br>
		The College and your teacher has acknowledged you for your fine work and contribution.
		</br>
		Please keep up the good work and don’t forget to show this message to your parents!
		</br>
		</br>
		${receivedBy} has recognised your agility in ${subject}.
		</br>
		Agile Domain identified: ${agility}
		${teacherComment}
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

	const meritsToGiveOut = Math.floor((yearPoints - meritPoints) / 25);
	const coordinatorEmail = `year${yearGroup}coordinator@stgregs.nsw.edu.au`;

	console.log(`${studentID}. Year Points: ${yearPoints}. Merit Points ${meritPoints}. Merits to give out is ${meritsToGiveOut}`)

	// Does student need a merit
	if (!meritsToGiveOut > 0 && !meritPoints <= 75) return console.log(`No merits for ${studentID}. Year Points: ${yearPoints}. Merit Points ${meritPoints}.`);

	const meritsList = [];
	let lastMerit = null;

	// Calculate which merits to give out
	if ((totalAwards % 3) == 0) lastMerit = "Maroon Merit";
	if ((totalAwards % 3) == 1) lastMerit = "Blue Merit";
	if ((totalAwards % 3) == 2) lastMerit = "White Merit";

	console.log(`${studentID}'s last merit was ${lastMerit}.`)

	// Determine merits to give out
	for (let i = 1; i <= meritsToGiveOut; i++) {
		if (lastMerit == 'Blue Merit') {
			meritsList.push('White Merit')
			lastMerit = 'White Merit';
			console.log(`${studentID} has earned a ${lastMerit}.`)

		} else if (lastMerit == 'White Merit') {
			meritsList.push('Maroon Merit');
			lastMerit = 'Maroon Merit';
			console.log(`${studentID} has earned a ${lastMerit}.`)

		} else if (lastMerit == 'Maroon Merit') {
			meritsList.push('Blue Merit');
			lastMerit = 'Blue Merit';
			console.log(`${studentID} has earned a ${lastMerit}.`)

		}
	}

	console.log(`${studentID} will be receiving ${meritsList}.`)

	try {
		// Update merit point totals
		await firebase.database().ref(`/Users/${studentID}`).update({
			TotalAwards: totalAwards + meritsToGiveOut,
			MeritPoints: meritPoints + meritsToGiveOut * 25,
		});

		// TODO: Make single object containing all merits and push once
		let meritText = '';
		const currentYear = new Date().getFullYear().toString();

		// Add merits to database
		meritsList.forEach(merit => {
			firebase.database().ref(`Logs/Merits/${currentYear}/${studentID}`).push({
				Name: studentName,
				Merit: merit,
				Time: Date.now(),
				Actioned: false,
				StudentNumber: studentID,
				Year: yearGroup,
			});

			meritText += `- ${merit}</br>`;
		});

		console.log(`Merits awarded to ${studentID}.`)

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

		console.log(`Email will be sent to ${coordinatorEmail}.`)

		return await mailTransport.sendMail(mailOptions);
	} catch (error) {
		console.error(error.message);
	}
});


async function isStudent(uid) {
	const user = await firebase.auth().getUser(uid);

	return user.customClaims['student'];
}


async function isStaff(uid) {
	const user = await firebase.auth().getUser(uid);

	return user.customClaims['staff'];
}


async function isYearCoordinator(uid) {
	const user = await firebase.auth().getUser(uid);

	return user.customClaims['yearco'];
}


async function isAdministrator(uid) {
	const user = await firebase.auth().getUser(uid);

	return user.customClaims['admin'];
}


async function isSystemAdministrator(uid) {
	const user = await firebase.auth().getUser(uid);

	return user.customClaims['sysadmin'];
}


async function validAuth(uid) {
	const user = await firebase.auth().getUser(uid);

	if (user) {
		return true;
	} else {
		return false;
	}
}


async function returnError(res, error) {
	console.error(error || 'An Unexpected Error Occurred');
	
	res.status(400).json(error);
}


//? ------------------------------------
//?  REDEEM REWARDS
//? ------------------------------------
api.post('/action/redeem', async (req, res) => {
    try {
		const uid = req.query.uid;
		const reward = req.query.reward;

		if (!uid || !reward) return returnError(res, 'Missing parameters');
		if (!validAuth(uid)) return returnError(res, 'Authentication failed');
		if (!await isStudent(uid)) return returnError(res, 'Student only request');

		const rewardsList = require('./rewards.json');
		const user = await firebase.auth().getUser(uid);
		const studentID = user.email.split('@')[0];
		
		const { YearGroup, Points } = await (
			await firebase.database().ref(`/Users/${studentID}/`).once('value')
		).val();

		console.log('BEFORE: ', YearGroup, Points);
		
		// Check if the reward points are for a dynamic item like the cap and change the points value.
		if (reward == 'st-gregs-cap') {
			const price = await firebase.database().ref(`/Items/RewardsPriceLists/Caps/Year${YearGroup}`).once('value');
			console.log("Price = " + price.val())
			rewardsList[reward] = price.val();
		}
		console.log('AFTER: ', rewardsList);

		// Ensure the reward exists and was not modified
		if (!rewardsList[reward]) {
			return returnError(res, 'Reward name was modified');
		}

		// Make sure the user has enough points to redeem
		if (Points < rewardsList[reward]) {
			return returnError(res, 'Insufficient points');
		}

		// Update users points
		await firebase.database().ref(`/Users/${studentID}/`).update({
			Points: firebase.database.ServerValue.increment(-rewardsList[reward])
		});

		// Create reward log
		firebase.database().ref(`/Logs/RedeemedRewards/${studentID}/`).push({
			Time: Date.now(),
			Name: user.displayName,
			Reward: reward,
			Actioned: false,
			StudentNumber: studentID,
			YearGroup: YearGroup,
			Price: rewardsList[reward]
		});

		//Decrement available caps if that was chosen.
		if (reward == 'st-gregs-cap') {
			await firebase.database().ref(`/Items/AvailableCaps/`).update({
				["Year" + YearGroup]: firebase.database.ServerValue.increment(-1)
			});
		}

		const mailOptions = {
			from: `St Greg\'s Rewards <${EMAIL_ADDRESS}>`,
			to: 'bvetrano@stgregs.nsw.edu.au',
			subject: `${user.displayName.split(' ')[0]} has redeemed a reward!`,
			html: `Hi Mr Vetrano,
			</br>
			</br>
			<strong>${user.displayName} (${studentID})</strong> has redeemed the reward <strong>${reward}</strong>.
			</br>
			</br>
			Let them know when you have actioned their request. </br>
			<a href="mailto:${studentID}@stgregs.nsw.edu.au">${studentID}@stgregs.nsw.edu.au</a>
			</br>
			</br>
			</br>
			Regards,
			</br>
			<a href="${REWARDS_URL}">St Greg's Rewards</a>`
		}

		await mailTransport.sendMail(mailOptions);

		return res.status(200).send('Success');
    } catch (error) {
        return returnError(res, error.message);
    }
});


//? ------------------------------------
//?  GET HOMEROOM STUDENTS
//? ------------------------------------
api.get('/homerooms/:homeroomID/students', async (req, res) => {
    try {
		const userID = req.query.uid;
		const homeroomID = req.params.homeroomID;

		if (!homeroomID || !userID) return returnError(res, 'Missing Parameters');
		if (await isStudent(userID)) return returnError(res, 'Staff Only Request');
	
		// Get students in particular homeroom
		firebase.database().ref('/Users/').orderByChild('HomeRoom').equalTo(homeroomID).once('value', students => {
			var homeroomStudents = [];

			// Make sure students exist
			if (!students.val()) return returnError(res, 'No students exist in homeroom');;
			
			let index = 0;
			let studentListLength = Object.keys(students.val()).length - 1;

			// Iterate through all students
			students.forEach(student => {
				const { StudentNumber, TotalPoints, Name } = student.val();

				firebase.database().ref(`/Logs/Students/${StudentNumber}/`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value', log => {
					let lastGreenStampTime = null;

					if (log.val()) {
						log.forEach(logTime => {
							lastGreenStampTime = new Date(logTime.val().Time).toString().substring(0, 10);
						});
					}

					homeroomStudents[index] = {
						FirstName: Name.split(' ')[0],
						LastName: Name.substring(Name.indexOf(' ')),
						StudentNumber: StudentNumber,
						TotalPoints: TotalPoints,
						YearPoints: student.val()[new Date().getFullYear()] || 0,
						LastGreenStamp: lastGreenStampTime || 'N/A',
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

		const { email } = await firebase.auth().getUser(userID);

		if (!isNaN(email.split('@')[0])) return returnError(res, 'User does not meet staff requirements');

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