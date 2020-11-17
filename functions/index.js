const functions = require('firebase-functions');
const firebase = require('firebase-admin');
const nodeMailer = require('nodemailer');
const express = require('express');
const cors = require('cors');

firebase.initializeApp();

const REWARDS_URL = 'https://rewards.stgregs.nsw.edu.au';
const MAIL_TRANSPORT = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_ADDRESS,
        pass: process.env.MAIL_CREDENTIALS,
    },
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
		await firebase.messaging().sendToDevice(student.val().fcmToken, payload);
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
		from: `St Greg\'s Rewards <${process.env.EMAIL_ADDRESS}>`,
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
	return MAIL_TRANSPORT.sendMail(mailOptions, (error, info) => {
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
	const coordinatorEmail = `year${yeargroup}coordinator@stgregs.nsw.edu.au`;

	// Does student need a merit
	if (!meritsToGiveOut > 0 && !meritPoints <=75) return;

	const meritsList = [];
	const lastMerit;

	// Calculate which merits to give out
	if ((totalAwards % 3) == 0) lastMeritAwardGiven = "Maroon Merit";
	if ((totalAwards % 3) == 1) lastMeritAwardGiven = "Blue Merit";
	if ((totalAwards % 3) == 2) lastMeritAwardGiven = "White Merit";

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
	meritsList.forEach(merit => {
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
		from: `St Greg\'s Rewards <${process.env.EMAIL_ADDRESS}>`,
		to: `${studentID}@stgregs.nsw.edu.au`,
		cc: yearCoordinatorEmail,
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

	return MAIL_TRANSPORT.sendMail(mailOptions, (error, info) => {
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

// Endpoint configuration
api.use(cors);
api.use('/api/v1', api);

exports.webApi = functions.https.onRequest(api);


function validAuth(headers) {
	const authHeaders = headers.authorization;

	
}

function verifyUser(headers) {

}


//? ------------------------------------
//?  UPDATE MESSAGING TOKEN
//? ------------------------------------
api.post('/token', (req, res) => {
    try {
        const user = req.query.user;
		const token = req.query.token;
		
		if (!validAuth(req.headers)) return;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];
            
            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Update students messaging token
                        admin.database().ref(`Users/Students/${user}/`).update({fcmToken: token}).then(() => {
                            res.status(201).send('Updated Token Successfully!');
                        }).catch(error => {
                            res.status(403).send(JSON.stringify(error));
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  DISABLE USER ACCOUNT
//? ------------------------------------

app.post('/account', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToDisable = req.body.userToDisable;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Disable user account depending on the user type (student / staff)
                        if (userToDisable.startsWith('5') || userToDisable.startsWith('6') || userToDisable.startsWith('7')) {
                            admin.database().ref(`Users/Students/${userToDisable}/`).update({disabled: true}).then(() => {
                                res.status(201).send(`Disabled ${userToDisable}'s student account!`);
                            });
                        } else {
                            admin.database().ref(`Users/Staff/${userToDisable}/`).update({disabled: true}).then(() => {
                                res.status(201).send(`Disabled ${userToDisable}'s staff account!`);
                            });
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            })
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  SEND SECURITY ALERT
//? ------------------------------------

app.post('/alert', (req, res) => {
    
    try {
        const user = req.body.user;
        const reason = req.body.reason;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // TODO: Add the students name, year group, and current profile

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        var mailOptions = {
                            from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
                            to: '63895@stgregs.nsw.edu.au',
                            subject: `Rewards Security Alert`,
                            html: `A security alert has been triggered!
                            </br>
                            </br>
                            <strong>User:</strong> ${user}
                            </br>
                            <strong>Reason:</strong> ${reason}
                            </br>
                            </br>
                            Regards,
                            </br>
                            St Greg's Rewards`
                        }
                    
                        return transporter.sendMail(mailOptions, (error, info) => {
                            if (error) {
                                console.error(error);
                                return res.status(400).send('Error Occurred While Trying To Send Security Alert Email!');
                            } else {
                                return res.status(200).send('Security Alert Sent Successfully!');
                            }
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  REDEEM REWARDS
//? ------------------------------------

app.post('/rewards', (req, res) => {
    
    try {
        const userId = req.body.user;
        const reward = req.body.reward;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Update user points, take points away and update student's balance
                        admin.database().ref(`Users/Students/${userId}`).once('value', user => {
                            const name = user.val().Name;

                            // Update students points with the updated value after purchasing reward
                            admin.database().ref(`Users/Students/${userId}`).update({
                                Points: parseInt(user.val().Points) - parseInt(determineRewardPrice(reward))
                            });
                    
                            // Create reward log when student redeems a reward
                            admin.database().ref(`Logs/RedeemedRewards/${userId}`).push({
                                Time: new Date(new Date().getTime() + 10 * 3600 * 1000).toString().replace( / GMT$/, "" ).substring(0, 24),
                                Name: name,
                                Reward: reward,
                                Actioned: false,
                            });
                    
                            var mailOptions = {
                                from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
                                to: 'bvetrano@stgregs.nsw.edu.au',
                                subject: `${name.substring(0, name.indexOf(' '))} has redeemed a reward!`,
                                html: `Hi Mr Vetrano,</br>
                                </br>
                                <strong>${name} (${userId})</strong> has redeemed the reward <strong>${reward}</strong>.</br></br>
                                Let them know when you have actioned their request. </br>
                                <a href="mailto:${userId}@stgregs.nsw.edu.au">${userId}@stgregs.nsw.edu.au</a></br>
                                </br>
                                </br>
                                Regards,</br>
                                <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
                            }
                    
                            return transporter.sendMail(mailOptions, (error, info) => {
                                if (error) {
                                    console.error(error);
                                    return res.status(400).send(JSON.stringify(error));
                                } else {
                                    return res.status(200).send('Successfully Redeemed Reward!');
                                }
                            });
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  UPDATE LAST VISITED TIME
//? ------------------------------------

app.post('/time', (req, res) => {
    
    try {
        const user = req.body.user;
        const time = req.body.time;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Disable user account depending on the user type (student / staff)
                        if (user.startsWith('5') || user.startsWith('6') || user.startsWith('7')) {
                            admin.database().ref(`Users/Students/${user}/`).update({lastLogon: time}).then(() => {
                                res.status(201).send(`Updated Last Login Time!`);
                            });
                        } else {
                            admin.database().ref(`Users/Staff/${user}/`).update({lastLogon: time}).then(() => {
                                res.status(201).send(`Updated Last Login Time!`);
                            });
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  GET HOMEROOM STUDENTS
//? ------------------------------------

app.post('/homeroom', (req, res) => {
    
    try {
        const homeroomCode = req.body.code;
        const user = req.body.user;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Make sure the homeroom has data
                        if (homeroomCode) {

                            // Get students in particular homeroom
                            admin.database().ref('Users/Students/').orderByChild('HomeRoom').equalTo(homeroomCode).once('value', students => {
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
                
                                        admin.database().ref(`Logs/Students/${StudentNumber}`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value', log => {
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
                                    res.status(400).send(`No students were present in homeroom ${homeroomCode}!`);
                                }
                            });
                        } else{
                            res.status(400).send('Homeroom code not supplied!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  GET RECENT POINTS
//? ------------------------------------

app.post('/recent', (req, res) => {
    
    try {
        const numberOfRecords = req.body.records;
        const user = req.body.user;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Get * amount of last student logs
                        admin.database().ref(`Logs/Students/${user}`).limitToLast(numberOfRecords).once('value', logs => {
                            var logItems = [];
                            
                            logs.forEach(log => {

                                // Format staff
                                const staffUsername = log.val().Staff;
                                const staff = staffUsername.substring(0, 1).toUpperCase() + ' ' + staffUsername.substring(1, 2).toUpperCase() + staffUsername.substring(2, staffUsername.length).toLowerCase();

                                // Format reason
                                const reason = (log.val().Reason == 'Green Stamp') ? `${log.val().Reason} x${log.val().Points}` : log.val().Reason;

                                // Format time
                                const day = log.val().Time.substring(8, 10);
                                const month = log.val().Time.substring(4, 7);
                                const shortTime = convertTime(log.val().Time.substring(16, 21));

                                const fullTime = `${day} ${month} - ${shortTime}`;

                                logItems.push({Staff: staff, Reason: reason, Time: fullTime});
                            });

                            res.status(200).send(logItems);
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  GET RECENT POINTS DISTRIBUTION
//? ------------------------------------

app.post('/distribution', (req, res) => {
    
    try {
        const user = req.body.user;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Iterate through all logs and add types of points together
                        admin.database().ref(`Logs/Students/${user}`).once('value', logs => {
                            var pointsDistribution = {greenStamp: 0, positiveMerit: 0, other: 0};

                            // Add up totals
                            logs.forEach(log => {
                                if (log.val().Reason == 'Green Stamp') {
                                    pointsDistribution.greenStamp += parseInt(log.val().Points);

                                } else if (log.val().Reason == 'Positive Merit') {
                                    pointsDistribution.positiveMerit += parseInt(log.val().Points);

                                } else {
                                    pointsDistribution.other += parseInt(log.val().Points);

                                }
                            });

                            // Remove 0.5 from student's profile
                            if (pointsDistribution.other.toString().includes('.')) {
                                parseFloat(pointsDistribution.other) - 0.5;
                            }

                            res.status(200).send(pointsDistribution);
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  GET YEAR GROUP TOTALS
//? ------------------------------------

app.post('/yeargroup', (req, res) => {
    
    try {
        const user = req.body.user;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {

                        // Iterate through all logs and add types of points together
                        admin.database().ref('Users/Students/').once('value', students => {
                            var yearGroupTotals = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};

                            students.forEach(student => {
                                if (student.val().YearGroup == "7") yearGroupTotals.Year7 += student.val().TotalPoints;
                                if (student.val().YearGroup == "8") yearGroupTotals.Year8  += student.val().TotalPoints;
                                if (student.val().YearGroup == "9") yearGroupTotals.Year9  += student.val().TotalPoints;
                                if (student.val().YearGroup == "10") yearGroupTotals.Year10  += student.val().TotalPoints;
                                if (student.val().YearGroup == "11") yearGroupTotals.Year11  += student.val().TotalPoints;
                                if (student.val().YearGroup == "12") yearGroupTotals.Year12  += student.val().TotalPoints;
                            });

                            // Round points the the last full point
                            if (yearGroupTotals.Year7.toString().includes('.')) {
                                yearGroupTotals.Year7 = parseFloat(yearGroupTotals.Year7) - 0.5;
                            }

                            if (yearGroupTotals.Year8.toString().includes('.')) {
                                yearGroupTotals.Year8 = parseFloat(yearGroupTotals.Year8) - 0.5;
                            }

                            if (yearGroupTotals.Year9.toString().includes('.')) {
                                yearGroupTotals.Year9 = parseFloat(yearGroupTotals.Year9) - 0.5;
                            }

                            if (yearGroupTotals.Year10.toString().includes('.')) {
                                yearGroupTotals.Year10 = parseFloat(yearGroupTotals.Year10) - 0.5;
                            }

                            if (yearGroupTotals.Year11.toString().includes('.')) {
                                yearGroupTotals.Year11 = parseFloat(yearGroupTotals.Year11) - 0.5;
                            }

                            if (yearGroupTotals.Year12.toString().includes('.')) {
                                yearGroupTotals.Year12 = parseFloat(yearGroupTotals.Year12) - 0.5;
                            }

                            res.status(200).send(yearGroupTotals);
                        });
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  ADD ADMINISTRATOR
//? ------------------------------------

app.post('/users/administrators/add', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.admin;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Check if the user to change is a student
                        if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                            admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                            
                                // Make sure the user is an administrator
                                if (administrator.val()) {
    
                                    // Add the user to the administrative users group
                                    admin.database().ref(`Users/Staff/${userToChange}`).update({isAdministrator: true}).then(() => {
                                        res.status(200).send(`${userToChange} has been added to the administrative users group!`);
                                    });
                                } else {
                                    res.status(403).send('You must be administrator to modify the administrator group!');
                                }
                            });
                        } else {
                            res.status(403).send('You are unable to add a student to the administrative group!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  REMOVE ADMINISTRATOR
//? ------------------------------------

app.post('/users/administrators/remove', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.admin;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Make sure the user to be changed is not a student
                        if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                            admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                            
                                // Make sure the user is an administrator
                                if (administrator.val()) {
    
                                    // Remove the selected user from the administrative users group
                                    admin.database().ref(`Users/Staff/${userToChange}`).update({isAdministrator: false}).then(() => {
                                        res.status(200).send(`${userToChange} has been removed to the administrative users group!`);
                                    });
                                } else {
                                    res.status(403).send('You must be administrator to modify the administrator group!');
                                }
                            });
                        } else {
                            res.status(403).send('A student cannot be removed from the administrator group as they are unable to be added in the first place!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  ADD YEAR COORDINATOR
//? ------------------------------------

app.post('/users/yearcoordinator/add', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.yearcoordinator;
        const yearLevel = req.body.yeargroup;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Check if the user to change is a student
                        if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                            admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                            
                                // Make sure the user is an administrator
                                if (administrator.val()) {
    
                                    // Add the user to the administrative users group
                                    admin.database().ref(`Users/Staff/${userToChange}`).update({YearCoordinator: yearLevel}).then(() => {
                                        res.status(200).send(`${userToChange} has been added to the yearcoordinators users group!`);
                                    });
                                } else {
                                    res.status(403).send('You must be administrator to modify the yearcoordinators group!');
                                }
                            });
                        } else {
                            res.status(403).send('You are unable to add a student to the yearcoordinators group!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  REMOVE YEAR COODINATOR
//? ------------------------------------

app.post('/users/yearcoordinator/remove', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.yearcoordinator;
        const yearLevel = req.body.yearGroup;

        // Make sure year level is an integer
        if (yearLevel.isInteger()) {

            // Check invalid authorization
            if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
                res.status(403).send('Unauthorised!');
            } else {
                const uid = req.headers.authorization.split('Bearer ')[1];

                // Check if the uid is valid against firebase auth
                admin.auth().getUser(uid).then(userRecord => {

                    // Verify if the user with the associated uid exists
                    if (userRecord) {

                        // Check if the current uid userRecord matches the student number
                        if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                            
                            // Make sure the user to be changed is not a student
                            if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                                admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                                
                                    // Make sure the user is an administrator
                                    if (administrator.val()) {
        
                                        // Remove the selected user from the administrative users group
                                        admin.database().ref(`Users/Staff/${userToChange}`).update({YearGroup: yearLevel}).then(() => {
                                            res.status(200).send(`${userToChange} has been removed to the yearcoordinator users group!`);
                                        });
                                    } else {
                                        res.status(403).send('You must be administrator to modify the yearcoordinators group!');
                                    }
                                });
                            } else {
                                res.status(403).send('A student cannot be removed from the yearcoordinators group as they are unable to be added in the first place!');
                            }
                        } else {
                            res.status(403).send('The supplied authentication token does not match the user creating the request!');
                        }
                    } else {
                        res.status(403).send('Unauthorised!');
                    }
                });
            }
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  ADD STUDENT SERVICES
//? ------------------------------------

app.post('/users/studentservices/add', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.studentservices;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Check if the user to change is a student
                        if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                            admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                            
                                // Make sure the user is an administrator
                                if (administrator.val()) {
    
                                    // Add the user to the administrative users group
                                    admin.database().ref(`Users/Staff/${userToChange}`).update({StudentServices: true}).then(() => {
                                        res.status(200).send(`${userToChange} has been added to the student services users group!`);
                                    });
                                } else {
                                    res.status(403).send('You must be administrator to modify the student services group!');
                                }
                            });
                        } else {
                            res.status(403).send('You are unable to add a student to the student services group!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//?  REMOVE STUDENT SERVICES
//? ------------------------------------

app.post('/users/studentservices/remove', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToChange = req.body.studentservices;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the student number
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Make sure the user to be changed is not a student
                        if (userToChange.startsWith('5') == false && userToChange.startsWith('6') == false && userToChange.startsWith('7') == false) {
                            admin.database().ref(`Users/Staff/${user}/isAdministrator`).once('value', administrator => {
                            
                                // Make sure the user is an administrator
                                if (administrator.val()) {
    
                                    // Remove the selected user from the administrative users group
                                    admin.database().ref(`Users/Staff/${userToChange}/StudentServices`).remove().then(() => {
                                        res.status(200).send(`${userToChange} has been removed to the student services users group!`);
                                    });
                                } else {
                                    res.status(403).send('You must be administrator to modify the student services group!');
                                }
                            });
                        } else {
                            res.status(403).send('A student cannot be removed from the student services group as they are unable to be added in the first place!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});


//? ------------------------------------
//?  ACTION AWARD
//? ------------------------------------

app.post('/yearcoordinator/action', (req, res) => {
    
    try {
        const user = req.body.user;
        const userToAction = req.body.userToAction;
        const meritId = req.body.meritId;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the user making the request
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Make sure the user to be changed is a student
                        if (userToAction.toString().startsWith('5') == true || userToAction.toString().startsWith('6') == true || userToAction.toString().startsWith('7') == true) {

                            admin.database().ref(`Logs/Merits/${userToAction}/${meritId}/`).update({
                                Actioned: true
                            }).then(() => {
                                res.status(200).send(`Merit for ${userToAction} has been actioned!`);
                            });

                        } else {
                            res.status(403).send('A staff member cannot have their merit actioned!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});



//? ------------------------------------
//? GET LOWEST POINTS
//? ------------------------------------

app.post('/yearcoordinator/lowest', (req, res) => {
    
    try {
        const user = req.body.user;
        const pointThreshold = req.body.pointThreshold;
        const yearGroup = req.body.yearGroup;

        // Check invalid authorization
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            res.status(403).send('Unauthorised!');
        } else {
            const uid = req.headers.authorization.split('Bearer ')[1];

            // Check if the uid is valid against firebase auth
            admin.auth().getUser(uid).then(userRecord => {

                // Verify if the user with the associated uid exists
                if (userRecord) {

                    // Check if the current uid userRecord matches the user making the request
                    if (userRecord.email.substring(0, userRecord.email.indexOf('@')) == user) {
                        
                        // Make sure the user to be changed is not a student
                        if (user.toString().startsWith('5') == false || user.toString().startsWith('6') == false || user.toString().startsWith('7') == false) {

                            // GET LOWEST MERITS

                        } else {
                            res.status(403).send('!');
                        }
                    } else {
                        res.status(403).send('The supplied authentication token does not match the user creating the request!');
                    }
                } else {
                    res.status(403).send('Unauthorised!');
                }
            });
        }
    } catch(error) {
        console.error(error);
        res.status(400).send(error);
    }
});
