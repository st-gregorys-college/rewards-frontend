//? ------------------------------------
//?  IMPORT DEPENDENCIES
//? ------------------------------------

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
const express = require('express');
const bodyParser = require('body-parser');
const { json } = require('body-parser');

// Enable CORS
const cors = require('cors')({origin: true});

// Initialize Firebase
admin.initializeApp();

//? ------------------------------------
//?  SETUP MAIL CREDENTIALS
//? ------------------------------------

let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'rewards@stgregs.nsw.edu.au',
        pass: 'System32Microchip'
    }
});



//? ------------------------------------
//?  SEND PUSH NOTIFICATIONS
//? ------------------------------------

exports.sendPushNotifications = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {
    
    // Context data
    const studentId = context.params.studentId;
   
    // Snapshot data
    const pointsMod = snapshot.after.val().Points;
    const receivedBy = snapshot.after.val().Staff;
    const reason = snapshot.after.val().Reason;

    // Get student snapshot
    admin.database().ref(`Users/Students/${studentId}`).once('value', studentSnapshot => {

        // User messaging token
        const fcmToken = studentSnapshot.val().fcmToken;

        // Check if user has an fcm token
        if (fcmToken != null) {

            // Notification contents
            const notificationTitle = `St Greg's Rewards`;
            const notificationBody = (reason == 'Positive Merit') ? `You received a ${reason} from ${receivedBy}.` : `You received ${pointsMod} ${(parseInt(pointsMod) == 1) ? 'point' : 'points'} from ${receivedBy} for ${reason}.`

            // Notification payload
            const payload = {
                notification: {
                    title: notificationTitle,
                    body: notificationBody,
                    click_action: 'https://rewards.stgregs.nsw.edu.au/',
                    icon: 'https://rewards.stgregs.nsw.edu.au/assets/img/notifications.png',
                }
            }

            // Send push notification
            return admin.messaging().sendToDevice(fcmToken, payload).then(response => {
                return 'Notification Sent Successfully!'
            }).catch(error => {
                console.log(`Error Sending Notification: ${error}`);
                return `An Error Occurred: ${error}`;
            });
        }else {
            return 'Messaging Token Does Not Exist!';
        }
    });
});



//? ------------------------------------
//?  POSITIVE MERIT EMAILS
//? ------------------------------------

exports.sendPositiveMeritEmails = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {

    // Context data
    const studentId = context.params.studentId;
    const reason = snapshot.after.val().Reason;

    // Check if the log is a positive merit
    if (reason  == 'Positive Merit') {

        // Snapshot dat 
        const receivedBy = snapshot.after.val().Staff;
        const studentNumber = snapshot.after.val().StudentNumber;
        const subject = snapshot.after.val().Subject;
        const teacherComment = snapshot.after.val().TeacherComment;
        const firstName = snapshot.after.val().StudentName.substring(0, snapshot.after.val().StudentName.indexOf(' '));

        (subject == '') ? subject = 'Not Recorded' : null;

        // Create email template
        const mailOptions = {
            from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
            to: `${studentNumber}@stgregs.nsw.edu.au`,
            subject: 'Positive Merit Notification',
            html: `Dear ${firstName},
            </br></br>
            <strong>${receivedBy}</strong> has recognised your positive efforts in <strong>${subject}</strong>.
            </br></br>
            Teacher's comment:
            </br>
            </strong>${teacherComment}</strong>
            </br>
            </br>
            Regards,</br>
            <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
        }

        // Send email
        return transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log(error.toString());
            } else {
                console.log('Mail Sent!');
            }
        });
    } else {
        return 'Reason given was not of type Positive Merit.';
    }
});



//? ------------------------------------
//?  SEND MERIT NOTIFICATIONS
//? ------------------------------------

exports.sendMeritNotifications = functions.database.ref('Users/Students/{studentId}/TotalPoints').onUpdate((snapshot, context) => {

    // Context data 
    const studentId = context.params.studentId;
    

    admin.database().ref(`Users/Students/${studentId}`).once('value', user => {

        // Snapshot data
        const year = (new Date.getFullYear)
        const yearPoints = user.val()[year];
        const studentName = user.val().Name;
        const firstName = studentName.substring(0, studentName.indexOf(' '));
        const yearGroup = user.val().YearGroup;

        var totalAwards =  user.val().TotalAwards;
        var meritPoints = user.val().MeritPoints;

        const numberOfMeritsToGiveOut = Math.floor((totalPoints - meritPoints) / 25);
        const yearCoordinatorEmail = `year${yearGroup}coordinator@stgregs.nsw.edu.au`;
        

        // Determine if student is receiving an award
        if (numberOfMeritsToGiveOut > 0 && meritPoints <= 75) {
            
            // Check what last merit given was and give out merits based on numberOfMeritsToGiveOut
            var meritsToGiveOut = [];
            var lastMeritAwardGiven;

            // Calculate which merits to give out next based on previous merit
            if ((totalAwards % 3) == 0) lastMeritAwardGiven = "Maroon Merit";
            if ((totalAwards % 3) == 1) lastMeritAwardGiven = "Blue Merit";
            if ((totalAwards % 3) == 2) lastMeritAwardGiven = "White Merit";

            // Figure out how many we need to give out and of what type.
            for (i = 1; i <= numberOfMeritsToGiveOut; i++) {
                if (lastMeritAwardGiven == "Blue Merit") {
                    meritsToGiveOut.push("White Merit");
                    lastMeritAwardGiven = "White Merit";
                    
                } else if (lastMeritAwardGiven == "White Merit") {
                    meritsToGiveOut.push("Maroon Merit");
                    lastMeritAwardGiven = "Maroon Merit";

                } else if (lastMeritAwardGiven == "Maroon Merit") {
                    meritsToGiveOut.push("Blue Merit");
                    lastMeritAwardGiven = "Blue Merit";
                }
            }

            // Update point totals
            admin.database().ref(`Users/Students/${studentId}/`).update({
                TotalAwards: totalAwards + numberOfMeritsToGiveOut,
                MeritPoints: meritPoints + (numberOfMeritsToGiveOut * 25)
            });
            
            // Add these merits to the database
            meritsToGiveOut.forEach(merit => {
                admin.database().ref(`Logs/Merits/${studentId}/`).push({
                    Name: studentName,
                    Merit: merit,
                    Time: new Date(new Date().getTime() + 10 * 3600 * 1000).toString().replace( / GMT$/, "" ).substring(0, 24),
                    Actioned: false,
                    StudentNumber: studentId,
                });
            });

            // Send one email containing all of the merits
            var meritText = "";

            meritsToGiveOut.forEach(merit => {
                meritText += ` - ${merit}</br>`
            });
            
            var mailOptions = {
                from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
                to: `${studentId}@stgregs.nsw.edu.au`,
                cc: yearCoordinatorEmail,
                subject: `Award Notification`,
                html: `Hi ${firstName},
                </br>
                </br>
                Congratulations, you have earned the following merit awards:</br>
                ${meritText}
                </br>
                Regards,
                </br>
                <a href="https://rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
            }

            // Send the email
            return transporter.sendMail(mailOptions, (error, info) => {
                if (error) {
                    console.log(error);
                    return 'Merit Email Failed To Send!';
                } else {
                    console.log('Merit Email Successfully Sent!');
                    return 'Merit Email Successfully Sent!';
                }
            });
        } else {
            return 'Student Does Not Require A Merit!';
        }
    });
});



//? ------------------------------------
//?  DETERMINE REWARD PRICING
//? ------------------------------------

function determineRewardPrice(reward) {
    if (reward == "vip-gold-card") {
        return 1000;

    } else if (reward == "$5-canteen-voucher") {
        return 75;

    } else if (reward == "st-gregs-logo-sticker") {
        return 50;
        
    } else if (reward == "canteen-line-pass-1-week") {
        return 60;

    } else if (reward == "menu-log-lunch") {
        return 200;

    } else if (reward == "$2-printing-credits") {
        return 40;

    } else if (reward == "200-house-points") {
        return 200;

    } else if (reward == "st-gregs-stationary") {
        return 75;

    } else if (reward == "st-gregs-vintage-college-pin") {
        return 500;

    } else if (reward == "st-gregs-water-bottle") {
        return 175;

    } else if (reward == "wireless-headphones") {
        return 250;

    } else if (reward == "st-gregs-vintage-rugby-jersey") {
        return 750;

    } else if (reward == "st-gregs-sports-equipment") {
        return 1000;

    } else if (reward == "st-gregs-shaving-kit") {
        return 1000;

    } else if (reward == "gaming-mouse") {
        return 1750;

    } else if (reward == "$50-event-cinema-tickets") {
        return 2000;

    } else if (reward == "$50-jb-hifi-gift-card") {
        return 2000;

    }
}

//? ------------------------------------
//?  CONVERT 24 TO 12 HOUR TIME
//? ------------------------------------

function convertTime(time) {
    // Check correct time format and split into components
    time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  
    if (time.length > 1) {
      time = time.slice(1);  // Remove full string match value
      
      time[5] = + time[0] < 12 ? ' AM' : ' PM'; // Set AM/PM
      time[0] = + time[0] % 12 || 12; // Adjust hours
    }
    
    return time.join (''); // return adjusted time or original string
  }



//? ----------------------------------------------------------------------
//?  HTTPS API ENDPOINT
//? ----------------------------------------------------------------------

const app = express();
const main = express();

// Configure API
main.use(cors);
main.use('/api/v1', app);
main.use(bodyParser.json());
main.set('Access-Control-Allow-Origin', '*');
main.use(bodyParser.urlencoded({ extended: false }));

// Export the API name, this will be passed as a main parameter
exports.webApi = functions.https.onRequest(main);



//? ------------------------------------
//?  UPDATE USER MESSAGING TOKEN
//? ------------------------------------

app.post('/token', (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');

    try {
        const user = req.body.user;
        const token = req.body.token;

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
    res.set('Access-Control-Allow-Origin', '*');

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
