const functions = require('firebase-functions')
const admin = require('firebase-admin')
const nodemailer = require('nodemailer')

admin.initializeApp()

let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'rewards@stgregs.nsw.edu.au',
        pass: 'stgregs123'
    }
})

exports.sendWebNotifications = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {
    // Context data
    var studentId = context.params.studentId

    // Snapshot data
    var pointsMod = snapshot.after.val().Points
    var receivedBy = snapshot.after.val().Staff
    var reason = snapshot.after.val().Reason

    return admin.database().ref(`Users/Students/${studentId}`).once('value', studentSnapshot => {
        // User messaging token
        var fcmToken = studentSnapshot.val().fcmToken
        var pointsTotal = studentSnapshot.val().Points

        // Notification contents
        var notificationTitle = `St Greg's Rewards`
        var notificationBody = `You received ${pointsMod} points from ${receivedBy} for ${reason}. You now have ${pointsTotal} points. Keep up the amazing work!`

        if (reason == 'Positive Merit') {
            notificationBody = `You received a Positive Merit from ${receivedBy}. You now have ${pointsTotal} points. Keep up the amazing work!`
        }

        if (fcmToken != null) {
            // Make grammer changes
            if (pointsMod == 1) {
                notificationBody.replace('points', 'point')
            }

            // Notification payload
            var payload = {
                notification: {
                    title: notificationTitle,
                    body: notificationBody,
                    click_action: 'https://rewards.stgregs.nsw.edu.au/',
                    icon: 'https://rewards.stgregs.nsw.edu.au/assets/images/notifications.png',  
                }
            }

            // Send notification
            admin.messaging().sendToDevice(fcmToken, payload).then(response => {
                // Notification sent successfully
            }).catch(function(err) {
                console.log(`Error sending notification: ${err}`)
            })
        }else{
            console.log('Firebase message could not be sent as the user has not authenticated before to capture their fcmtoken.')
        }
    })
})

exports.positiveMeritEmails = functions.database.ref('Logs/Students/{studentId}/{pushId}').onWrite((snapshot, context) => {
    // Context data
    var studentId = context.params.studentId

    // Snapshot data
    if (snapshot.after.val().Reason  == "Positive Merit") {
        var Staff = snapshot.after.val().Staff
        var StudentNumber = snapshot.after.val().StudentNumber
        var Subject = snapshot.after.val().Subject
        var TeacherComment = snapshot.after.val().TeacherComment
        var FirstName = snapshot.after.val().StudentName.substring(0, snapshot.after.val().StudentName.indexOf(' '))

        // If subject is nothing
        if (Subject == "") {
            Subject = "Not Recorded"
        }

        const mailOptions = {
            from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
            to: StudentNumber + '@stgregs.nsw.edu.au',
            subject: 'Positive Merit Notification',
            html: `Dear ${FirstName},
            </br></br>
            <strong>${Staff}</strong> has recognised your positive efforts in <strong>${Subject}</strong>.
            </br></br>
            Teacher's comment:
            </br>
            ${TeacherComment}
            </br>
            </br>
            Regards,</br>
            <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
        }

        return transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log(error.toString())
            } else {
                console.log('Mail Sent!')
            }
        })
    }
})

exports.sendMeritNotifications = functions.database.ref('Users/Students/{studentId}/TotalPoints').onUpdate((snapshot, context) => {
    var studentID = context.params.studentId

    var 
})