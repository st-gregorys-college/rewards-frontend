//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudents = [];
var allStaff = [];

function getAllStudents() {

    // Get a snapshot of all students
    firebase.database().ref('Users/Students/').on('value', snapshot => {

        // Clear out existing values
        writeToElement('disabledUsersListStudents', '');

        // Iterate through students and add to array
        snapshot.forEach(student => {
            if (student.val().disabled) {
                document.getElementById('disabledUsersListStudents').innerHTML += `<div class="alert alert-primary points-fields list-item" onclick="enableUserAccount('${student.val().StudentNumber}')"><strong>${student.val().Name}</strong> (${student.val().StudentNumber}/${student.val().YearGroup})</div>`;
            }
            
            allStudents.push(student.val());
        });

        // Hide loaders
        hideElement('disabledUsers-loader');
    });
}

function getAllStaff() {

    // Get a snapshot of all staff
    firebase.database().ref('Users/Staff').on('value', snapshot => {

        // Clear out existing values
        writeToElement('disabledUsersListStaff', '');
        writeToElement('studentServices-list', '');
        writeToElement('administrator-list', '');
        writeToElement('yearcoordinator-list', '');
        
        // Add administrators and year coordinators to cards
        snapshot.forEach(staff => {
            if (staff.val().isAdministrator) {
                document.getElementById('administrator-list').innerHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeAdministrator('${staff.key}')"><strong>${staff.key}</strong></div>`;
            }

            if (staff.val().YearCoordinator != null || staff.val().isAdministrator) {
                document.getElementById('yearcoordinator-list').innerHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeYearCoordinator('${staff.key}')"><strong>${staff.key}</strong> (${(staff.val().isAdministrator) ? 'All Year Groups' : `Year ${staff.val().YearCoordinator}`})</div>`;
            }

            if (staff.val().disabled) {
               document.getElementById('disabledUsersListStaff').innerHTML = `<div class="alert alert-primary points-fields list-item" onclick="enableUserAccount('${staff.key}')"><strong>${staff.key}</strong></div>`;
            }

            if (staff.val().StudentServices) {
                document.getElementById('studentServices-list').innerHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeStudentServicesStaff('${staff.key}')"><strong>${staff.key}</strong></div>`;
            }

            allStaff.push(staff.val());
        });
        
        // Hide loaders
        hideElement('studentServices-loader');
        hideElement('administrator-loader');
        hideElement('yearcoordinator-loader');
    });
}

function getRewards() {

    // Get snapshot of reason dropdown items
    firebase.database().ref('/Items/Reasons').on('value', snapshot => {
        var index = 1;
        var reasonsHTML = '';

        // Create a list of reasons in html
        snapshot.forEach(function(childSnapshot) {
            reasonsHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeReason('${childSnapshot.key}')">${index}. <strong>${childSnapshot.val()}</strong></div>`;
            index++;
        });

        // Hide loader
        hideElement('reasons-loader');

        // Add html to list
       writeToElement('reasonsList', reasonsHTML);
    });
}

function loadPointModifiers() {
    document.getElementById('year7modifier').value = pointModifiers[0];
    document.getElementById('year8modifier').value = pointModifiers[1];
    document.getElementById('year9modifier').value = pointModifiers[2];
    document.getElementById('year10modifier').value = pointModifiers[3];
    document.getElementById('year11modifier').value = pointModifiers[4];
    document.getElementById('year12modifier').value = pointModifiers[5];
}

// Populate the last date that the positive merit were imported.
function writeLastImportDate(){
    firebase.database().ref('/Logs/Positive_Merits_Imports').limitToLast(1).once('value', snapshot => {
        writeToElement("last-import-positive-merits-date", "Last imported by " + snapshot.val()[Object.keys(snapshot.val())].Staff + " at "+ snapshot.val()[Object.keys(snapshot.val())].Time)
    });
}

writeLastImportDate()