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
            if (isUserStudent(getUser()) == false) {

                var studentNumber = qrData.substring(qrData.length - 5, qrData.length);

                firebase.database().ref(`Users/Students/${studentNumber}`).once('value', snapshot => {
                    
                    // Make sure the student exists in the database
                    if (snapshot.val() != null) {
                        var Name = snapshot.val().Name;
                        var YearGroup = snapshot.val().YearGroup;
                        var StudentNumber = snapshot.val().StudentNumber;

                        var Reason = 'QR';
                        var Points = 1;

                        // Get all the student student services staff memebers
                        firebase.database().ref('Users/Staff/').once('value', staff => {

                            // Check each staff member to check if they are a student services staff
                            staff.forEach(staff => {
                                if (staff.val().StudentServices) {
                                    // Change the reason depending on the year group
                                    if (getUser() == staff.key) {
                                        if (YearGroup == '8') {
                                            Reason = "Office Boy";
                
                                        } else if (YearGroup == '9') {
                                            Reason = "Flag Boy";
                                            Points = 0.5;
                                        }
                                    }
                                }
                            });

                            // Log the awarded points and update then on the students profile
                            var modalData = {
                                StudentNumber: StudentNumber,
                                Points: 1,
                                YearGroup: YearGroup,
                                Student: Name
                            };
                        
                            var logData = {
                                Staff: getUser(),
                                Student: Name,
                                Points: Points,
                                Time: getDate(),
                                Reason: Reason,
                                StudentNumber: StudentNumber
                            };

                            writeAuditLog(`QR code scanned for ${Name} (${studentNumber})`, getUser()).then(() => {});

                            writeToModal(modalData);
                            updatePoints(1, StudentNumber, true);
                            writeLog(logData, false);
                        });
                    } else {
                        writeAuditLog(`QR Code scanned for ${studentNumber} who does not exist!`, getUser()).then(() => {
                            console.log(`${studentNumber} does not exist!`);
                        });
                    }
                });
            } else {
                window.location.href = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
            }
        }
        currentQRCode = qrData;
    }
}