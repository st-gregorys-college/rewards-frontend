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
    firebase.database().ref('/Users/').on('value', snapshot => {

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

// Populate the last date that the positive merit were imported.
function writeLastImportDate(){
    firebase.database().ref('/Logs/Imports').orderByChild('POSITIVEMERITS').limitToLast(1).once('value', snapshot => {
        writeToElement("last-import-positive-merits-date", "Last imported by " + snapshot.val()[Object.keys(snapshot.val())].Staff + " at "+ new Date(snapshot.val()[Object.keys(snapshot.val())].Time).toString().split(' GMT')[0])
    });
}

writeLastImportDate()

async function loadPointModifiers() {
    const pointModifiers = await getPointMod();
    let index = 7;
    
    pointModifiers.forEach(mod => {
        document.getElementById(`year${index}modifier`).value = mod;

        index++;
    });
}