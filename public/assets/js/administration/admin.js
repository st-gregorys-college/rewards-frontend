//!  ------------------------------------------------------------------------------------------
//!
//!  admin.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

async function addReasons() {
    var reason = document.getElementById('reasonsField').value;

    if (reason != "") {

        // Add reason from database
        firebase.database().ref('/Items/Reasons/').push(reason);
        
        // Clear input value
        document.getElementById('reasonsField').value = "";

        // Tell user a reason has been added
        await writeAuditLog(`User added ${reason} as a new dropdown item`, getUser());

        document.getElementById('reasons-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 10px;';
        writeToElement('reasons-error', `Added reason: ${reason}`);

    } else {
        alert('Please enter a valid reason!');
    }
}

async function removeReason(itemIndex) {

    // Remove reason from database
    firebase.database().ref(`Items/Reasons/${itemIndex}/`).remove().then(async () => {
        await writeAuditLog(`User removed reason at index ${itemIndex}`, getUser());
    });
}

async function updatePositiveMeritValue() {
    var newValue = document.getElementById('positiveMeritField').value;

    if (newValue != "") {
        firebase.database().ref('Items/PositiveMerit/').update({
            Value: parseInt(newValue)
        }).then(async () => {
            await writeAuditLog(`User updated the value of a positive merit to ${newValue}`, getUser());
        });

        document.getElementById('positive-merit-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 0px;';
        writeToElement('positive-merit-error', `Updated positive merit value to: ${newValue}`);
    }
}

function syncProfilePictures() {
    allStudents.forEach(student => {
        var studentNumber = student.StudentNumber;

        try {
            firebase.storage().ref(`student-profile-pictures/${studentNumber}.jpg`).getDownloadURL().then(url => {
                firebase.database().ref(`/Users/${studentNumber}`).update({
                    profileUrl: url
                });
            });
        } catch {
            console.log('Profile picture does not exist!');
        }
    });
}

function updatePointModifiers() {
    var error = false;
    var numbers = [1, 2, 3];

    // Error Checking
    for (i = 7; i <= 12 && error != true; i++) {
        var inputValue = parseInt(document.getElementById(`year${i}modifier`).value);
        
        if (numbers.includes(inputValue) == false) {
            error = true;
        }
    }

    // Update the values in database
    if (error == false) {
        firebase.database().ref('Items/PointModifiers').update({
            Year7: parseInt(document.getElementById('year7modifier').value),
            Year8: parseInt(document.getElementById('year8modifier').value),
            Year9: parseInt(document.getElementById('year9modifier').value),
            Year10: parseInt(document.getElementById('year10modifier').value),
            Year11: parseInt(document.getElementById('year11modifier').value),
            Year12: parseInt(document.getElementById('year12modifier').value)
        });
    
        document.getElementById('pointmod-error').style = "display: block; color: green; margin-top: 16px;";
    } else {
        document.getElementById('pointmod-error').style = "display: block; color: red; margin-top: 16px;";
        document.getElementById('pointmod-error').innerHTML = "You must enter a number more than 0 and less than 4!";
    }
}

function showFullImportConfirmation() {
    document.getElementById('full-importer-confirmation').style.display = "block";
    document.getElementById('fake-full-import').style.display = "none";
    document.getElementById('full-import').style.display = "block";
}

function fullImportConfirmationChecks() {
    if (document.getElementById('full-importer-confirmation-text').value == 'yes'){
        confirmParse(true)
        console.log("Completed.")
        //Hide the modal
        //$('#exampleModalCenter').modal('hide');
    } else {
        document.getElementById('full-import-error-text').style.display = "block"
        document.getElementById('full-import-error-text').innerHTML = "<strong>Error: Please enter yes to confirm.</strong>"
        console.log(document.getElementById('full-importer-confirmation-text').value)
    }
}