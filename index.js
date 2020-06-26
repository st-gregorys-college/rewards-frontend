// const functions = require('firebase-functions')
// const admin = require('firebase-admin')
// const nodemailer = require('nodemailer')
// const cors = require('cors');
// const express = require('express');

// admin.initializeApp()

// let transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'rewards@stgregs.nsw.edu.au',
//         pass: 'System32Microchip'
//     }
// })

// exports.sendWebNotifications = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {
//     // Context data
//     var studentId = context.params.studentId

//     // Snapshot data
//     var pointsMod = snapshot.after.val().Points
//     var receivedBy = snapshot.after.val().Staff
//     var reason = snapshot.after.val().Reason

//     admin.database().ref(`Users/Students/${studentId}`).once('value', studentSnapshot => {
//         // User messaging token
//         var fcmToken = studentSnapshot.val().fcmToken

//         // Notification contents
//         var notificationTitle = `St Greg's Rewards`
//         var notificationBody = `You received ${pointsMod} points from ${receivedBy} for ${reason}.`

//         if (reason == 'Positive Merit') {
//             notificationBody = `You received a Positive Merit from ${receivedBy}.`
//         }

//         // Check if the user has an FCM token
//         if (fcmToken != null) {
//             // Make grammar changes
//             if (pointsMod == "1") {
//                 notificationBody.replace('points', 'point')
//             }

//             // Notification payload
//             var payload = {
//                 notification: {
//                     title: notificationTitle,
//                     body: notificationBody,
//                     click_action: 'https://rewards.stgregs.nsw.edu.au/',
//                     icon: 'https://rewards.stgregs.nsw.edu.au/assets/img/notifications.png',  
//                 }
//             }

//             // Send notification
//             return admin.messaging().sendToDevice(fcmToken, payload).then(response => {
//                 // Notification sent successfully
//             }).catch(function(err) {
//                 console.log(`Error sending notification: ${err}`)
//             })
//         }else{
//             return 'Firebase Messaging Token does not exist.'
//         }
//     })
// })

// exports.positiveMeritEmails = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {
//     // Context data
//     var studentId = context.params.studentId

//     // Snapshot data
//     if (snapshot.after.val().Reason  == "Positive Merit") {
//         var Staff = snapshot.after.val().Staff
//         var StudentNumber = snapshot.after.val().StudentNumber
//         var Subject = snapshot.after.val().Subject
//         var TeacherComment = snapshot.after.val().TeacherComment
//         var FirstName = snapshot.after.val().StudentName.substring(0, snapshot.after.val().StudentName.indexOf(' '))

//         // If subject is nothing
//         if (Subject == "") {
//             Subject = "Not Recorded"
//         }

//         // Create email template
//         const mailOptions = {
//             from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
//             to: StudentNumber + '@stgregs.nsw.edu.au',
//             subject: 'Positive Merit Notification',
//             html: `Dear ${FirstName},
//             </br></br>
//             <strong>${Staff}</strong> has recognised your positive efforts in <strong>${Subject}</strong>.
//             </br></br>
//             Teacher's comment:
//             </br>
//             </strong>${TeacherComment}</strong>
//             </br>
//             </br>
//             Regards,</br>
//             <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
//         }

//         // Send email
//         return transporter.sendMail(mailOptions, (error, info) => {
//             if (error) {
//                 console.log(error.toString())
//             } else {
//                 console.log('Mail Sent!')
//             }
//         })
//     } else {
//         return 'Reason given was not of type Positve Merit.'
//     }
// })

// exports.sendMeritNotifications = functions.database.ref('Users/Students/{studentId}/TotalPoints').onUpdate((snapshot, context) => {
//     var studentID = context.params.studentId
//     var totalPoints = snapshot.after.val()

//     admin.database().ref(`Users/Students/${studentID}`).once('value', user => {
//         var studentName = user.val().Name
//         var firstName = studentName.substring(0, studentName.indexOf(' '))

//         var totalAwards =  user.val().TotalAwards
//         var meritPoints = user.val().MeritPoints
//         var yearGroup = user.val().YearGroup

//         var numberOfMeritsToGiveOut = Math.floor((totalPoints - meritPoints) / 25)
//         var yearCoordinatorEmail = `year${yearGroup}coordinator@stgregs.nsw.edu.au`

//         if (numberOfMeritsToGiveOut > 0) {
//             // We need to give out some merits
//             // Check what last merit given was and give out "numberOfMeritsToGiveOut" amount of merits
//             var meritsToGiveOut = []
//             var lastMeritAwardGiven

//             if ((totalAwards % 3) == 0) lastMeritAwardGiven = "Maroon Merit"
//             if ((totalAwards % 3) == 1) lastMeritAwardGiven = "Blue Merit"
//             if ((totalAwards % 3) == 2) lastMeritAwardGiven = "White Merit"

//             // Figure out how many we need to give out and of what type.
//             for (i = 1; i <= numberOfMeritsToGiveOut; i++) {
//                 if (lastMeritAwardGiven == "Blue Merit") {
//                     meritsToGiveOut.push("White Merit")
//                     lastMeritAwardGiven = "White Merit"
                    
//                 } else if (lastMeritAwardGiven == "White Merit") {
//                     meritsToGiveOut.push("Maroon Merit")
//                     lastMeritAwardGiven = "Maroon Merit"

//                 } else if (lastMeritAwardGiven == "Maroon Merit") {
//                     meritsToGiveOut.push("Blue Merit")
//                     lastMeritAwardGiven = "Blue Merit"
//                 }
//             }

//             // Update totals
//             admin.database().ref(`Users/Students/${studentID}/`).update({
//                 TotalAwards: totalAwards += numberOfMeritsToGiveOut,
//                 MeritPoints: meritPoints += numberOfMeritsToGiveOut * 25
//             })

//             // Log the merit so we can make a list of merits to action for Year Coordinators
//             meritsToGiveOut.forEach(merit => {
//                 admin.database().ref(`Logs/Merits/${studentID}/`).push({
//                     Name: studentName,
//                     Merit: merit,
//                     Time: new Date(new Date().getTime() + 10 * 3600 * 1000).toString().replace( / GMT$/, "" ).substring(0, 24),
//                     Actioned: false,
//                     StudentNumber: studentID,
//                 })
//             })

//             // Use meritsToGiveOut array and send an email one email with a list of merits earned.
//             var meritText = ""
//             meritsToGiveOut.forEach(merit => {
//                 meritText += ` - ${merit}</br>`
//             })
            
//             var mailOptions = {
//                 from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
//                 to: `${studentID}@stgregs.nsw.edu.au`,
//                 cc: yearCoordinatorEmail,
//                 subject: `Award Notification`,
//                 html: `Hi ${firstName},
//                 </br>
//                 </br>
//                 Congratulations, you have earned the following merit awards:</br>
//                 ${meritText}
//                 </br>
//                 Regards,
//                 </br>
//                 <a href="https://rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
//             }

//             // Send the email
//             return transporter.sendMail(mailOptions, (error, info) => {
//                 if (error) {
//                     console.log(error.toString())
//                 } else {
//                     console.log('Mail Sent!' + info)
//                 }
//             })
//         } else {
//             return 'Student does not require a merit.'
//         }
//     })
// })

// exports.sendRewardNotifications = functions.database.ref('Logs/Redeemed_Rewards/{studentId}/{rewardId}').onUpdate((snapshot, context) => {
//     var studentID = context.params.studentId

//     var studentName = snapshot.after.val().Name
//     var selectedReward = snapshot.after.val().Reward
//     var firstName = studentName.substring(0, studentName.indexOf(' '))

//     var mailOptions = {
//         from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
//         to: '63895@stgregs.nsw.edu.au',
//         subject: `${firstName} has redeemed a reward!`,
//         html: `Hi Mr Vetrano,</br>
//         </br>
//         <strong>${studentName} (${studentID})</strong> has redeemed the reward <strong>${selectedReward}</strong>.</br></br>
//         Let them know when you have actioned their request. </br>
//         <a href="mailto:${studentID}@stgregs.nsw.edu.au">${studentID}@stgregs.nsw.edu.au</a></br>
//         </br>
//         </br>
//         St Greg's Rewards</br>
//         <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
//     }

//     return transporter.sendMail(mailOptions, (error, info) => {
//         if (error) {
//             console.log(error.toString())
//         } else {
//             console.log('Mail Sent!' + info)
//         }
//     })
// })

// // HTTP API Endpoints
// const app = express();
// app.use(cors({ origin: true }));

// // Most, if not all events should trigger an email to people in the database record specified
// // Username and any other content listed after should be separated using a #. This will make it much easier to
// // determine what each part of the element is.

// app.get('/redeem-reward', (req, res) => {
//     // Reward
//     // Student Number


//   return res.status(200).send('Redeeming Reward!');
// });

// app.put('/add-notification-token/:data', (req, res) => {
//     const data = req.params.data;

//     const username = data.substring(0, data.indexOf(','));
//     const token = data.substring(data.indexOf(',') + 1, data.length);

//     console.log(username, token);

//     admin.database().ref(`Users/Students/${username}/`).update({
//         fcmToken: token
//     });

//     return res.status(200).send(`Success!`); 
// });

// app.put('/disable-account/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Disabling User\'s Account!');
// });

// app.put('/enable-account/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Enabling User\'s Account');
// });

// app.put('/send-security-alert/:data', (req, res) => {
//     const data = req.params.data;

//     const username = data.substring(0, data.indexOf('#'));
//     const email = username + "@stgregs.nsw.edu.au";
//     const alert = data.substring(data.indexOf('#', data.length));

//   return res.status(200).send('Send Security Alert');
// });

// app.put('/create-audit-log/:data', (req, res) => {
//     const data = req.params.data;

//     const username = data.substring(0, data.indexOf('#'));
//     const content = data.substring(data.indexOf('#'), data.length);
//     const time = new Date();

//   return res.status(200).send('Create Audit Log');
// });

// app.put('/add-administrator/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Add Administrative User');
// });

// app.put('/remove-administrator/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Remove Administrative User');
// });

// app.put('/add-yearcoordinator/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Add Year Coordinator');
// });

// app.put('/remove-yearcoordinator/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Remove Year Coordinator');
// });

// app.put('/add-studentservices/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Add Student Services');
// });

// app.put('/remove-studentservices/:data', (req, res) => {
//     const username = req.params.data;

//   return res.status(200).send('Remove Student Services');
// });

// exports.api = functions.https.onRequest(app);