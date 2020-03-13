//!  ------------------------------------------------------------------------------------------
//!
//!  qr-code.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function getStudentFromUrl() {
    let url = window.location.href // get url

    if (url.includes('/?=')) {
        let studentNumber = url.substring(url.length - 5, url.length) // get student number from url

        var databaseReference = database.ref('Users/Students/').child(studentNumber)

        // get student data based off of the student number from above
        databaseReference.once('value', function(snapshot) {
            var studentName = snapshot.child('Name').val()
            var studentYear = snapshot.child('YearGroup').val()

            writeToModal(studentNumber, 1, studentYear, studentName)
            qrWriteToDatabase(studentNumber, studentName)
        })
    }
}

function writeToModal(studentNumber, points, studentYear, studentName) {
    let modalTextContent = `<b>${points}</b> ${pointsWording} been added to <b>${studentName} (${studentNumber})</b> in <b>Year ${studentYear}</b>.`
    var pointsWording = " point has"

    // change wording depending on
    if (points > 1) {
      pointsWording = " points have"
    }

    points = points.toString()
    
    writeToElement('modalText', modalTextContent)
}

function qrWriteToDatabase(studentNumber, studentName) {
    const staff = getUser()
    const time = getDate()
    const points = 1
    const reasons = "QR"

    var databaseReference = database.ref('Users/Students/').child(studentNumber)
    var logStudentReference = database.ref('Logs/Students').child(studentNumber)
    var logStaffReference = database.ref('Logs/Staff/').child(staff)

    writeDatabaseLog(staff, studentName, points, time, reasons, logStudentReference, logStaffReference)
    updatePoints(databaseReference, points, true)
}