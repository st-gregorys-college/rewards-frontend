//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudents = [];
var allStaff = [];
var disabledUsers = [];

function getAllStudents() {
    var index = 0;
    
    // Get a snapshot of all students
    firebase.database().ref('Users/Students/').on('value', snapshot => {
        snapshot.forEach(student => {
            allStudents[index] = student.val();

            if (student.val().disabled) {
                disabledUsers.push(student.val());
            }

            index++;
        });

        getDisabledUsers()
    });
}

function getAllStaff() {

    // Get a snapshot of all staff
    firebase.database().ref('Users/Staff').on('value', snapshot => {
        var adminHTML = '';
        var yearCoHTML = '';
        var index = 0;
        
        // Add administrators and year coordinators to cards
        snapshot.forEach(staff => {
            if (staff.val().isAdministrator) {
                adminHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeAdministrator('${staff.key}')"><strong>${staff.key}</strong></div>`;
            }

            if (staff.val().YearCoordinator != null || staff.val().isAdministrator) {
                yearCoHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeYearCoordinator('${staff.key}')"><strong>${staff.key}</strong> (${(staff.val().isAdministrator) ? 'All Year Groups' : `Year ${staff.val().YearCoordinator}`})</div>`;
            }

            allStaff[index] = staff.val();

            index++;
        });
        
        // Hide loaders
        hideElement('administrator-loader');
        hideElement('yearcoordinator-loader');

        // Add list html
        writeToElement('administrator-list', adminHTML);
        writeToElement('yearcoordinator-list', yearCoHTML);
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
    })
}

function getDisabledUsers() {
    hideElement('disabledUsers-loader');

    disabledUsers.forEach(user => {
        document.getElementById('disabledUsers-list').innerHTML += `<div class="alert alert-primary points-fields list-item"><strong>${user.Name}</strong> (${user.StudentNumber}/${user.YearGroup})</div>`;
    });
}