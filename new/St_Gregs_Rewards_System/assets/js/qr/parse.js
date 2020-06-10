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
                    var Name = snapshot.val().Name;
                    var YearGroup = snapshot.val().YearGroup;
                    var StudentNumber = snapshot.val().StudentNumber;
                    
                    var Reason = 'QR';

                    if (getUser() == 'dsherd' || getUser() == 'lwilloughby' || getUser() == 'junderwood') {
                        if (YearGroup == '8') {
                            Reason = "Office Boy";

                        } else if (YearGroup == '9') {
                            Reason = "Flag Boy";
                        }
                    }

                    var modalData = {
                        StudentNumber: StudentNumber,
                        Points: 1,
                        YearGroup: YearGroup,
                        Student: Name
                    };
                
                    var logData = {
                        Staff: getUser(),
                        Student: Name,
                        Points: 1,
                        Time: getDate(),
                        Reason: Reason,
                        StudentNumber: StudentNumber
                    };

                    writeToModal(modalData);
                    updatePoints(1, StudentNumber, true);
                    writeLog(logData, false);
                } else {
                    console.log(`${studentNumber} does not exist!`);
                }
            })
        }
        currentQRCode = qrData;
    }
}