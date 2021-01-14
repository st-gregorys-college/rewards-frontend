//!  ------------------------------------------------------------------------------------------
//!
//!  parse.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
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

                        var pointModifications = [0, 0, 0, 0, 0, 0];

                        firebase.database().ref('Items/PointModifiers').once('value', pointModifiers => {

                            pointModifications[0] = parseInt(pointModifiers.val().Year7);
                            pointModifications[1] = parseInt(pointModifiers.val().Year8);
                            pointModifications[2] = parseInt(pointModifiers.val().Year9);
                            pointModifications[3] = parseInt(pointModifiers.val().Year10);
                            pointModifications[4] = parseInt(pointModifiers.val().Year11);
                            pointModifications[5] = parseInt(pointModifiers.val().Year12);

                            // Get all the student student services staff members
                            firebase.database().ref('Users/Staff/').once('value', staff => {

                                // Check each staff member to check if they are a student services staff
                                staff.forEach(staff => {
                                    if (staff.val().StudentServices) {
                                        // Change the reason depending on the year group
                                        if (getUser() == staff.key) {
                                            if (YearGroup == '8') {
                                                Reason = "Office Boy";
                                            }
                                        }
                                    }
                                });

                                let pointMod = Points * pointModifications[parseInt(YearGroup) - 7];

                                // Log the awarded points and update then on the students profile
                                var modalData = {
                                    StudentNumber: StudentNumber,
                                    Points: Points * pointMod,
                                    YearGroup: YearGroup,
                                    Student: Name
                                };
                            
                                var logData = {
                                    Staff: getUser(),
                                    Student: Name,
                                    Points: Points * pointMod,
                                    Time: getTime(),
                                    Reason: Reason,
                                    StudentNumber: StudentNumber
                                };

                                writeAuditLog(`QR code scanned for ${Name} (${StudentNumber})`, getUser());

                                writeToModal(modalData);
                                updatePoints(Points, StudentNumber, true);
                                writeLog(logData, false);
                            });
                        });
                    } else {
                        writeAuditLog(`QR Code scanned for ${StudentNumber} who does not exist!`, getUser());
                    }
                });
            } else {
                writeAuditLog(`QR Code scanned for ${StudentNumber} by student`, getUser());
                window.location.href = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
            }
        }
        currentQRCode = qrData;
    }
}