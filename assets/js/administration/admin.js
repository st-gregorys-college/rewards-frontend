//!  ------------------------------------------------------------------------------------------
//!
//!  admin.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function addReasons() {
    var reason = document.getElementById('reasonsField').value;

    if (reason != "") {

        // Add reason from database
        firebase.database().ref('/Items/Reasons/').push(reason);
        
        // Clear input value
        clearInputValue('reasonsField');

        // Tell user a reason has been added
        document.getElementById('reasons-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 10px;';
        writeToElement('reasons-error', `Added reason: ${reason}`);

    } else {
        alert('Please enter a valid reason!');
    }
}

function removeReason(itemIndex) {

    // Remove reason from database
    firebase.database().ref(`Items/Reasons/${itemIndex}/`).remove();
}

function updatePositiveMeritValue() {
    var newValue = document.getElementById('positiveMeritField').value;

    if (newValue != "") {
        firebase.database().ref('Items/PositiveMerit/').update({
            Value: parseInt(newValue)
        });

        document.getElementById('positive-merit-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 0px;';
        writeToElement('positive-merit-error', `Updated positive merit value to: ${newValue}`);
    }
}

function removePoint(itemIndex, itemText) {
    console.log(`Point to remove at ${itemIndex} with content ${itemText}`);
}

// Export database nodes to CSV file
function exportData(type) {
    console.log(`Exporting ${type} data.`);
    var path = `/Users/${type}`;

    if (type == "Logs") {  
        path = '/Logs/';
    }

    firebase.database().ref(path).once('value', function(snapshot) {
        var csvContent = "data:text/csv;charset=utf-8,";
        var index = 0;

        if (type == "Students") {
            csvContent += ["Homeroom","Name","Current Points","Student Number","Total Points", "Year Group", "FCM Token", "Profile Picture", "\r\n"];       
        } else if (type == "Staff") {
            csvContent += ["Staff Name","Administrator", "User ID", "\r\n"];
        }

        // Convert objects to an array
        snapshot.forEach(function(childSnapshot) {
            if (type == "Students") {
                csvContent += (Object.values(childSnapshot.val()) + ",\r\n");

            } else if (type == "Staff") {
                csvContent += (Object.keys(snapshot.val())[index] + "," + Object.values(childSnapshot.val()) + ",\r\n");

            } else if (type == "Logs") {
                var ii = 0;

                childSnapshot.forEach(function(users) {
                    // Format:
                    // Space
                    // 63895
                    // Space
                    // Headings
                    // logs

                    // Add space for log data
                    csvContent += (" ,\r\n");

                    // User name
                    csvContent += (Object.keys(childSnapshot.val())[ii] + ",\r\n");

                    // Add space for log data
                    csvContent += (" ,\r\n");

                    // Headings
                    csvContent += ["Points","Reason","Name","Time","\r\n"]    ;

                    // Enumerate logs
                    users.forEach(function(log) {
                        csvContent += (Object.values(log.val()) + ",\r\n");
                    })

                    ii++;
                })
            } 

            index++;
        })

        // Download CSV
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${type}_export.csv`);
        document.body.appendChild(link); // Required for FF
        link.click();
    })
    
}

var operator = ''

function dataTypeDropdown(itemText) {
    document.getElementById('dataTypeDropdown').innerHTML = `Data Type: <strong>${itemText}</strong>`;

    document.getElementById('reason-dropdown').style = 'display: none;';
    document.getElementById('operator-dropdown').style = 'display: block;';
    document.getElementById('valueInput').style = 'display: block';
}

function operatorDropdown(itemText) {
    document.getElementById('operatorDropdown').innerHTML = `Operator: <strong>${itemText}</strong>`;
    
    operator = itemText;
}

function queryStudents() {
    var inputValue = document.getElementById('valueInput').value;
    var queryStudents = [];
    var index = 0;
    var queryHTML = '';

    if (inputValue != '') {
        if (operator == "Greater than") {
            allStudents.forEach(student => {
                if (student.Points > inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });

        } else if (operator == "Less than") {
            allStudents.forEach(student => {
                if (student.Points < inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });
        } else if (operator == "Equal to") {
            allStudents.forEach(student => {
                if (student.Points == inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });
        }

        document.getElementById('student-query-list').innerHTML = queryHTML;
    }
}

function removeAdministrator(username) {
    if (username != "administrator") {
        firebase.database().ref(`Users/Staff/${username}`).update({
        isAdministrator: false
    });
    } else {
        alert('You cannot remove the local admin from administrator group.');
    }
}

function addAdministrator() {
    var username = document.getElementById('userInputField').value;

    if (username != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            isAdministrator: true
        })

        document.getElementById('userInputField').value = "";
    }
}

function removeYearCoordinator(username) {
    if (username != 'administrator') {
        firebase.database().ref(`Users/Staff/${username}/YearCoordinator`).remove();
    } else {
        alert('You cannot remove the local admin the year coordinator group.');
    }    
}

function addYearCoordinator() {
    var username = document.getElementById('yearcoordinatorInputField').value;
    var yearGroup = document.getElementById('yearGroupInputField').value;

    if (username != '' && yearGroup != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            YearCoordinator: yearGroup
        });
    } 

    document.getElementById('yearcoordinatorInputField').value = '';
    document.getElementById('yearGroupInputField').value = '';
}

function syncProfilePictures() {
    allStudents.forEach(student => {
        var studentNumber = student.StudentNumber;

        try {
            firebase.storage().ref(`student-profile-pictures/${studentNumber}.jpg`).getDownloadURL().then(url => {
                firebase.database().ref(`Users/Students/${studentNumber}`).update({
                    profileUrl: url
                });
            });
        } catch {
            console.log('Profile picture does not exist!');
        }
    });
}