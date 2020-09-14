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

    var meritDropdownElement = document.getElementById('meritsYearGroupDropdown');
    var selectedMeritsYearGroup = meritDropdownElement.options[meritDropdownElement.selectedIndex].value;

    console.log(selectedMeritsYearGroup);

    showElement('merits-loader');

    // Clear existing values
    writeToElement('meritsList', '');
    
    studentMerits.forEach(merit => {
        var meritType = merit.Merit.substring(merit.Merit.length - 6, merit.Merit);
        var meritColour = (meritType == 'Blue') ?  '#7CB6E1' : (meritType == 'White') ? '#ffffff' : (meritType == 'Maroon') ? '#820024' : '';

        if (selectedMerit == 'unactioned') {
            if (merit.Actioned == false) {
                if (merit.YearGroup == selectedMeritsYearGroup || selectedMeritsYearGroup == 'All') {
                    document.getElementById('meritsList').innerHTML += `<div class="alert alert-primary points-fields list-item" style="font-size: 14px; margin-bottom: 4px; padding: 8px;" id="${merit.StudentNumber}" meritId="${merit.MeritID}" onclick="actionMerit(${merit.StudentNumber})"><strong>${merit.LastName} ${merit.FirstName}</strong> (${merit.StudentNumber}) - ${merit.Merit}<div style="float: right; border-radius: 50%; background-color: ${meritColour}; padding: 10px;"></div></div>`;
                }
            }
        } else if (selectedMerit == 'actioned') {
            if (merit.Actioned) {
                if (merit.YearGroup == selectedMeritsYearGroup || selectedMeritsYearGroup == 'All') {
                    document.getElementById('meritsList').innerHTML += `<div class="alert alert-primary points-fields list-item" style="font-size: 14px; margin-bottom: 4px; padding: 8px;" id="${merit.StudentNumber}" meritId="${merit.MeritID}" onclick="unactionMerit(${merit.StudentNumber})"><strong>${merit.LastName} ${merit.FirstName}</strong> (${merit.StudentNumber}) - ${merit.Merit}<div style="float: right; border-radius: 50%; background-color: ${meritColour}; padding: 10px;"></div></div>`;
                }
            }
        }
    });

    hideElement('merits-loader');
}

function actionMerit(studentNumber) {
    var meritId = document.getElementById(studentNumber).getAttribute('meritId');

    const uid = firebase.auth().currentUser.uid;

        try {
            var settings = {
                "url": "https://rewards.stgregs.nsw.edu.au/api/v1/yearcoordinator/action",
                "method": "POST",
                "timeout": 0,
                "headers": {
                    "Authorization": `Bearer ${uid}`,
                    "Content-Type": "application/json"
                },
                "data": JSON.stringify({
                    "user": getUser(),
                    "userToAction": studentNumber,
                    "meritId": meritId
                }),
            };
            
            $.ajax(settings).done(function (response) {
                console.log(response);
            });
        } catch (error) {
            console.log(error);
        }

    writeAuditLog(`User actioned a merit for ${studentNumber}`, getUser())
}


function unactionMerit(studentNumber) {
    var meritId = document.getElementById(studentNumber).getAttribute('meritId');

    firebase.database().ref(`Logs/Merits/${studentNumber}/${meritId}/`).update({
        Actioned: false
    }).then(() => {
        writeAuditLog(`User unactioned a merit for ${studentNumber}`, getUser());
    });
}