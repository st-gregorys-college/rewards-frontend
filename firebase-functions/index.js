const functions = require('firebase-functions')
const admin = require('firebase-admin')
const nodemailer = require('nodemailer')
const { firebaseConfig } = require('firebase-functions')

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

        // Check if the user has an FCM token
        if (fcmToken != null) {
            // Make grammar changes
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

        // Create email template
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
            </strong>${TeacherComment}</strong>
            </br>
            </br>
            Regards,</br>
            <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
        }

        // Send email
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

    // Get another snapshot of the user to get access their profile
    // Check meritPoints is >25 50 or 75 and what CurrentMerit is - 0 for none, 1 for Blue Award, 2 for White Award, 3 for Maroon Award.
    // If meritPoints is >= 25 and currentMerit is 2 - give them a blue.
    // If meritPoints is >= 50 but <= 75 and currentMerit is 1 - give them a blue.
    // If meritPoints is >= 130 and currentMerit is <= 2 - give them a blue and reset currentMerit to 0 and meritPoints = meritPoints - 75

    // THIS ALL NEEDS TO BE WRAPPED IN ANOTHER SNAPSHOT

    numberOfMeritsToGiveOut = Math.floor(snapshot.after.val().TotalPoints - snapshot.after.val().MeritPoints / 25)
    


    if (numberOfMeritsToGiveOut > 0) {
        // We need to give out some merits.
        // Check what last merit given was and give out meritPointsDivision amount of merits
        meritsToGiveOut = []
        var lastMeritAwardGiven
        if ((snapshot.after.val().numberOfMeritAwardsGiven % 3) == 0) lastMeritAwardGiven = "Blue Merit"
        if ((snapshot.after.val().numberOfMeritAwardsGiven % 3) == 0) lastMeritAwardGiven = "White Merit"
        if ((snapshot.after.val().numberOfMeritAwardsGiven % 3) == 0) lastMeritAwardGiven = "Maroon Merit"

        // Figure out how many we need to give out and of what type.
        for (i = 0; i <= numberOfMeritsToGiveOut; i++) {
            if (lastMeritAwardGiven == "Blue Merit") {
                meritsToGiveOut.push("White Merit")
                lastMeritAwardGiven = "White Merit"
            } else if (lastMeritAwardGiven == "White Merit"){
                meritsToGiveOut.push("Maroon Merit")
                lastMeritAwardGiven == "Maroon Merit"
            } else if (lastMeritAwardGiven == "Maroon Merit"){
                meritsToGiveOut.push("White Merit")
                lastMeritAwardGiven == "White Merit"
            };
        }

        // Update totals
        snapshot.after.val().numberOfMeritAwardsGiven += numberOfMeritToGiveOut
        snapshot.after.val().meritPoints += numberOfMeritToGiveOut * 25

        // Use meritsToGiveOut array and send an email one email with a list of merits earned.
        var studentMailOptions = {
            from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
            to: studentEmail,
            cc: yearCoordinatorEmail,
            subject: meritType,
            html: `Dear ${firstName},
            </br>
            </br>
            Congratulations, you have earned the following merit awards:</br>
            ${meritsToGiveOut}. 
            </br>
            </br>
            Regards,
            </br>
            <a href="https://rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
        }

        //  // Send the email
        //  return transporter.sendMail(studentMailOptions, (error, info) => {
        //     if (error) {
        //         console.log(error.toString())
        //     } else {
        //         console.log('Mail Sent!' + info)
        //     }
        // })
        
        
        
    }


    var studentID = context.params.studentId
    var studentEmail = studentID + '@stgregs.nsw.edu.au'

    var studentName = snapshot.after.val().Name
    var firstName = studentName.substring(0, studentName.indexOf(' '))

    var totalPoints = parseInt(snapshot.after.val().TotalPoints)
    var yearGroup = parseInt(snapshot.after.val().YearGroup)

    var meritType = ''

    // Fits the merit award category
    if (totalPoints > 25) {
        admin.database().ref(`Users/Year_Coordinators/Year_${yearGroup}`).once('value', snapshot => {
            var yearCoordinatorUsername = snapshot.val()
            var yearCoordinatorEmail = yearCoordinatorUsername + '@stgregs.nsw.edu.au'

            var points = 0
            var meritSelected = false

            // Check if the student reaches a merit target
            if (totalPoints >= 75 && meritSelected == false) {
                meritType = 'Merit Medallion'
                points = 75
                meritSelected = true
            } else if (totalPoints >= 50 && meritSelected == false) {
                meritType = 'Merit Award'
                points = 50
                meritSelected = true
            } else if (totalPoints >= 25 && meritSelected == false) {
                meritType = 'Diary Award'
                points = 25
                meritSelected = true
            }

            var studentMailOptions = {
                from: 'St Greg\'s Rewards <rewards@stgregs.nsw.edu.au>',
                to: studentEmail,
                cc: yearCoordinatorEmail,
                subject: meritType,
                html: `Dear ${firstName},
                </br>
                </br>
                Congratulations, you have earned a ${meritType} for accumulating a total of ${points} points!
                </br>
                </br>
                Regards,
                </br>
                <a href="https://rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
            }

            // Send email
           return transporter.sendMail(studentMailOptions, (error, info) => {
                if (error) {
                    console.log(error.toString())
                } else {
                    console.log('Mail Sent!' + info)
                }
            })
        })
    }
})