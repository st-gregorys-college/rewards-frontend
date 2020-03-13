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

    
    let url = window.location.href

    if (url.includes('/?=')) {
        let studentNumber = url.substring(url.length - 5, url.length)
        let studentName
        let studentYear

        var databaseReference = database.ref('Users/Students/').child(studentNumber)

        databaseReference.once('value', function(snapshot) {
            studentName = snapshot.child('Name').val()
            studentYear = snapshot.child('YearGroup').val()
        })

        console.log("from getStudentFromURL + ", studentNumber + studentName + studentYear)
        writeToModal(studentNumber, 1, studentYear, studentName)
        qrWriteToDatabase(studentNumber, studentName)
    }
}

function writeToModal(studentNumber, points, studentYear, studentName) {

    let pointsWording = " point has"

    if (points > 1) {
      pointsWording = " points have"
    }

    points = points.toString()
    
    writeToElement('modalText', `<b>${points}</b> ${pointsWording} been added to <b>${studentName} (${studentNumber})</b> in <b>Year ${studentYear}</b>.`)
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