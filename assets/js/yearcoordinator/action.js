//!  ------------------------------------------------------------------------------------------
//!
//!  action.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function getMerits() {
    var e = document.getElementById('meritsSelection');
    var selectedMerit = e.options[e.selectedIndex].value;

    showElement('merits-loader');

    // Clear existing values
    writeToElement('meritsList', '');
    
    studentMerits.forEach(merit => {
        if (selectedMerit == 'unactioned') {
            if (merit.Actioned == false) {
                document.getElementById('meritsList').innerHTML += `<div class="alert alert-primary points-fields list-item" style="font-size: 14px; margin-bottom: 4px; padding: 8px;" id="${merit.StudentNumber}" meritId="${merit.MeritID}" onclick="actionMerit(${merit.StudentNumber})"><strong>${merit.LastName} ${merit.FirstName}</strong> (${merit.StudentNumber}) - ${merit.Merit}</div>`;
            }
        } else if (selectedMerit == 'actioned') {
            if (merit.Actioned) {
                document.getElementById('meritsList').innerHTML += `<div class="alert alert-primary points-fields list-item" style="font-size: 14px; margin-bottom: 4px; padding: 8px;" id="${merit.StudentNumber}" meritId="${merit.MeritID}" onclick="unactionMerit(${merit.StudentNumber})"><strong>${merit.LastName} ${merit.FirstName}</strong> (${merit.StudentNumber}) - ${merit.Merit}</div>`;
            }
        }
    });

    hideElement('merits-loader');
}

function actionMerit(studentNumber) {
    var meritId = document.getElementById(studentNumber).getAttribute('meritId');

    firebase.database().ref(`Logs/Merits/${studentNumber}/${meritId}/`).update({
        Actioned: true
    }).then(() => {
        writeAuditLog(`User actioned a merit for ${studentNumber}`, getUser());
    });
}

function unactionMerit(studentNumber) {
    var meritId = document.getElementById(studentNumber).getAttribute('meritId');

    firebase.database().ref(`Logs/Merits/${studentNumber}/${meritId}/`).update({
        Actioned: false
    }).then(() => {
        writeAuditLog(`User unactioned a merit for ${studentNumber}`, getUser());
    });
}