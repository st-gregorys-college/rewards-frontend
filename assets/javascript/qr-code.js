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

var currentQR = ''

function getStudentFromUrl(qrData) {
    if (currentQR != qrData) {
        console.log(qrData)

        if (qrData.includes('/?=')) {
            let studentNumber = qrData.substring(qrData.length - 5, qrData.length) // get student number from url

            // make sure the student exists in the database
            database.ref('Users/Students/').child(studentNumber).once('value', function(snapshot) {
                if (snapshot.val() != null){
                    var studentName = snapshot.child('Name').val()
                    var studentYear = snapshot.child('YearGroup').val()

                    writeToModal(studentNumber, 1, studentYear, studentName)
                    qrWriteToDatabase(studentNumber, studentName, studentYear)
                } else {
                    alert('Student doesn\'t exist')
                }
            })
        }

        currentQR = qrData
    }
}

function writeToModal(studentNumber, points, studentYear, studentName) {
    var pointsWording = " point has"

    // change wording depending on number of points
    if (points > 1) {
      pointsWording = " points have"
    }

    points = points.toString()

    let modalTextContent = `<b>${points}</b> ${pointsWording} been added to <b>${studentName} (${studentNumber})</b> in <b>Year ${studentYear}</b>.`
    writeToElement('modalText', modalTextContent)
}

function qrWriteToDatabase(studentNumber, studentName, yearGroup) {
    const staff = getUser()
    const time = getDate()
    const points = 1
    var reasons = "QR"

    // Change reason depending on user type. 
    //! This will only happen on student services staff
    if (getUser() == 'dsherd' || getUser() == 'lwilloughby' || getUser() == 'junderwood') {
        if (yearGroup == '8') {
            reasons = "Office Boy"
        } else if (yearGroup == '9') {
            reasons = "Flag Boy"
        }
    }

    var databaseReference = database.ref('Users/Students/').child(studentNumber)
    var logStudentReference = database.ref('Logs/Students/').child(studentNumber)
    var logStaffReference = database.ref('Logs/Staff/').child(staff)

    writeDatabaseLog(staff, studentName, points, time, reasons, studentNumber, logStudentReference, logStaffReference)
    updatePoints(databaseReference, points, true)
}
function qrCodeScanner() {
    // This method will trigger user permissions
    Html5Qrcode.getCameras().then(devices => {
    if (devices && devices.length) {
        var cameraId = devices[0].id

        if (devices.length == 2) {
            cameraId = devices[1].id
        }
      
        // Create instance of the object.
        const html5QrCode = new Html5Qrcode("qr-reader")

        html5QrCode.start(
        cameraId,     // retreived in the previous step.
        {
            fps: 10,    // sets the framerate to 10 frame per second
            qrbox: 200  // sets only 250 X 250 region of viewfinder to
                        // scannable, rest shaded.
        },
        qrCodeMessage => {
            // Do something if the code was read
                // The code is not the same as the previous
            getStudentFromUrl(qrCodeMessage)
            document.getElementById('qr-reader').remove()
        },
        errorMessage => {
            // QR code not in line of sight of camera
            hideElement('qrcode-Loader')
        })
        .catch(err => {
            // Start failed, handle it. For example,
            console.log(`Unable to start scanning, error: ${err}`)
        })
    }
  }).catch(err => {
    // handle err
  })
}