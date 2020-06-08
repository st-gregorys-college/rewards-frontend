//!  ------------------------------------------------------------------------------------------
//!
//!  parse.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var currentQRCode;

function getStudentFromURL(qrData) {

    // Make sure the same QR code is not being read straight after
    if (currentQRCode != qrData) {
        if (qrData.includes('/?=')) {
            var studentNumber = qrData.substring(qrData.length - 5, qrData.length);

            firebase.database().ref(`Users/Students/${studentNumber}`).once('value', snapshot => {
                
                // Make sure the student exists in the database
                if (snapshot.val() != null) {
                    var studentName = snapshot.val().Name;
                    var studentYear = snapshot.val().YearGroup;

                    // Write to modal
                    // Write to database
                } else {
                    console.log(`${studentNumber} does not exist!`);
                }
            })
        }
        currentQRCode = qrData;
    }
}