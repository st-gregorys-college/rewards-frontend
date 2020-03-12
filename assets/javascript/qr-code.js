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
    var url = window.location.href

    if (url.includes('/?=')) {
        var studentNumber = url.substring(url.length - 5, url.length)

        writeToModal(studentNumber, 1)
        qrWriteToDatabase(studentNumber)
    }
}

function writeToModal(studentNumber, points) {

    var pointsWording = " point has"

    if (points > 1) {
      pointsWording = " points have"
    }

    points = points.toString()
    
    if (studentNumber != null) {
        var databaseReference = database.ref('Users/Students/').child(studentNumber)

        databaseReference.once('value', function(snapshot) {
            var studentName = snapshot.child('Name').val()
            var studentYear = snapshot.child('YearGroup').val()
    
            writeToElement('modalText', `<b>${points}</b> ${pointsWording} been added to <b>${studentName} (${studentNumber})</b> in <b>Year ${studentYear}</b>.`)
        })
    }
}

function qrWriteToDatabase(studentNumber) {
    var staff = getUser()
    var time = getDate()
    var points = 1
    var reasons = "QR"

    var databaseReference = database.ref('Users/Students/').child(studentNumber)
    var logStudentReference = database.ref('Logs/Students').child(studentNumber)
    var logStaffReference = database.ref('Logs/Staff/').child(staff)

    writeDatabaseLog(staff, studentNumber, points, time, reasons, logStudentReference, logStaffReference)
    updatePoints(databaseReference, points, true)
}