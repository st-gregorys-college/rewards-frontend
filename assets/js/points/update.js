//!  ------------------------------------------------------------------------------------------
//!
//!  update.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function savePoints(index) {
    var StudentNumber = returnedSearchStudents[index].StudentNumber;
    var Name = returnedSearchStudents[index].Name;
    var YearGroup = returnedSearchStudents[index].YearGroup;

    var Reason = '';
    var Points = 1;

    var error = false;    

    // Determine where to get the reason input from
    if (document.getElementById(`reasonDropDown${index}`).innerText == 'Other') {
        Reason = document.getElementById(`reasonField${index}`).value;

    } else {
        Reason = document.getElementById(`reasonDropDown${index}`).innerText.replace('Reason: ', '');
    }

    // Data Validation
    if (Reason.length < 5) {
        error = true;

        writeToElement('modalErrorText', `Please enter a reason longer than 5 characters.`);
        document.getElementById(`reasonField${index}`).style.borderColor = "red";

    } else if (Reason == "Select Reason") { 
        error = true;

        writeToElement('modalErrorText', `Please enter a valid reason.`);
        document.getElementById(`reasonDropDown${index}`).style.borderColor = "red";

    } else if (Reason == "") {
        error = true;

        document.getElementById(`reasonDropDown${index}`).style.borderColor = "#007bff";
        document.getElementById(`reasonField${index}`).style.borderColor = "red";

    }

    // Get all the student student services staff memebers
    firebase.database().ref('Users/Staff/').once('value', staff => {

        // Check each staff member to check if they are a student services staff
        staff.forEach(staff => {
            if (staff.val().StudentServices) {

                // Change the reason depending on the year group
                if (getUser() == staff.key) {
                    if (YearGroup == '9' && Reason == 'Flag Boy') {
                        Points = 0.5;
                    }
                }
            }
        });

        var modalData = {
            StudentNumber: StudentNumber,
            Points: Points,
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
    
        if (error == false) {
            writeLog(logData, false);
            updatePoints(1, StudentNumber, false);
            writeToModal(modalData);
    
        } else {
            clickElement('displayErrorModalButton');
        }
    });    
}

function updatePoints(pointsValue, StudentNumber, isQR) {
    
    if (isUserStudent(getUser()) == false) {

        // Get previous points value
        firebase.database().ref(`Users/Students/${StudentNumber}`).once('value', user => {
            var yearGroup = parseInt(user.val().YearGroup);
            var pointMod = pointModifiers[yearGroup - 7];

            var updatedTotal = parseInt(user.val().Points) + parseInt(pointsValue) * pointMod;
            var updatedTotalPoints = parseInt(user.val().TotalPoints) + parseInt(pointsValue) * pointMod;

            firebase.database().ref(`Users/Students/${StudentNumber}`).update({
                Points: updatedTotal,
                TotalPoints: updatedTotalPoints
            });

            // Update current year running total
            firebase.database().ref(`Users/Students/${StudentNumber}/${getYear()}/`).update({
                Points: updatedTotalPoints
            });

            if (isQR == true) {
                setElementAttribute('modalOkayButton', 'onclick', 'refreshPage()');
            } else {
                setElementAttribute('modalOkayButton', 'onclick', 'refreshAfterAddingPoints()');
            }
        });
    } else {
        writeAuditLog(`User tried to access updatePoints();`, getUser());
    }
}

function updateGreenStampPoints(pointsValue, StudentNumber) {

    //Get previous points value
    if (isUserStudent(getUser()) == false) {
        firebase.database().ref(`Users/Students/${StudentNumber}`).once('value', user => {
            var yearGroup = parseInt(user.val().YearGroup);
            var pointMod = pointModifiers[yearGroup - 7];

            var updatedTotal = parseInt(user.val().Points) + parseInt(pointsValue) * pointMod;
            var updatedTotalPoints = parseInt(user.val().TotalPoints) + parseInt(pointsValue) * pointMod;

            firebase.database().ref(`Users/Students/${StudentNumber}`).update({
                Points: updatedTotal,
                TotalPoints: updatedTotalPoints
            });

            // Update current year running total
            firebase.database().ref(`Users/Students/${StudentNumber}/${getYear()}/`).update({
                Points: updatedTotalPoints
            });
        });
    } else {
        writeAuditLog(`User tried to access updateGreenStampPoints();`, getUser());
    }
}

function writeLog(logData, greenStamps) {
    if (isUserStudent(getUser()) == false) {
        if (greenStamps == false) {
            firebase.database().ref(`Logs/Students/${logData.StudentNumber}`).push({
                Reason: logData.Reason,
                Time: logData.Time,
                Points: logData.Points,
                Staff: logData.Staff
            });
        
            firebase.database().ref(`Logs/Staff/${getUser()}`).push({
                Reason: logData.Reason,
                Time: logData.Time,
                Points: logData.Points,
                Student: logData.Student,
                StudentNumber: logData.StudentNumber,
            });
        } else {
            firebase.database().ref(`Logs/Students/${logData.StudentNumber}`).push({
                Reason: logData.Reason,
                Time: logData.Time,
                Points: logData.Points,
                Staff: logData.Staff
            });
    
            firebase.database().ref(`Logs/Greenstamps/${getUser()}`).push({
                Reason: logData.Reason,
                Time: logData.Time,
                Points: logData.Points,
                Student: logData.Student,
                StudentNumber: logData.StudentNumber,
            });
        }
    } else {
        writeAuditLog(`User tried to access writeLog();`, getUser());
    }
}