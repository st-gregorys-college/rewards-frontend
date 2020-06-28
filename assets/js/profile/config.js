//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function loadUserName() {
    writeToElement('header', `${getUserName()}'s Profile`);
}

function getUserProfile() {
    if (isUserStudent(getUser())) {
        var greenStampTotal = 0;
        var positiveMeritTotal = 0;
        var otherTotal = 0;

        firebase.database().ref(`Logs/Students/${getUser()}`).once('value', logs => {
            logs.forEach(log => {
                // Separate points for graph
                var logReason = log.val().Reason;

                // Sort each log item depending on their the reason points
                if (logReason == 'Positive Merit') {
                    positiveMeritTotal += positiveMeritWorth;

                } else if (logReason == 'Green Stamp') {
                    greenStampTotal += parseInt(log.val().Points);

                } else {
                    otherTotal += parseFloat(log.val().Points);                        
                }

                if ((log.val().Points).toString().includes('.')) {
                    parseFloat(otherTotal) - 0.5;
                }
                
                var existingHTML = document.getElementById('profile-points-list').innerHTML;

                logReason = (log.Reason == 'Green Stamp') ? `${log.val().Reason} x${log.val().Points}` : log.val().Reason;

                document.getElementById('profile-points-list').innerHTML = `
                    <div class="col-3 truncate no-padding">${log.val().Staff}</div>
                    <div class="col-4 truncate no-padding">${logReason}</div>
                    <div class="col-5 truncate no-padding">${log.val().Time.substring(0, 24)}</div>
                `
                + existingHTML;                
            });

            updateProfileChart(positiveMeritTotal, greenStampTotal, otherTotal);
            loadProfile(positiveMeritTotal, greenStampTotal, otherTotal);
        });

    } else {
        firebase.database().ref(`Logs/Staff/${getUser()}`).once('value', logs => {
            var greenStampTotal = 0;
            var positiveMeritTotal = 0;
            var otherTotal = 0;

            logs.forEach(log => {
                // Separate points for graph
                var logReason = log.val().Reason;

                // Sort each log item depending on their the reason points
                if (logReason == 'Positive Merit') {
                    positiveMeritTotal += positiveMeritWorth;

                } else if (logReason == 'Green Stamp') {
                    greenStampTotal += parseInt(log.val().Points);

                } else {
                    otherTotal += parseFloat(log.val().Points);                        
                }

                if ((log.val().Points).toString().includes('.')) {
                    parseFloat(otherTotal) - 0.5;
                }
                
                var existingHTML = document.getElementById('profile-points-list').innerHTML;

                logReason = (log.val().Reason == 'Green Stamp') ? `${log.val().Reason} x${log.val().Points}` : log.val().Reason;

                document.getElementById('profile-points-list').innerHTML = `
                    <div class="col-3 truncate no-padding">${log.val().Staff}</div>
                    <div class="col-4 truncate no-padding">${logReason}</div>
                    <div class="col-5 truncate no-padding">${log.val().Time.substring(0, 24)}</div>
                `
                + existingHTML;                
            });

            updateProfileChart(positiveMeritTotal, greenStampTotal, otherTotal);
            loadProfile(positiveMeritTotal, greenStampTotal, otherTotal);
        });
    }
}

function loadProfile(positiveMeritTotal, greenStampTotal, otherTotal) {

    // Get a snapshot of the student
    if (isUserStudent(getUser())) { 
        firebase.database().ref(`Users/Students/${getUser()}/`).once('value', snapshot => {
            var NameLine = `${snapshot.val().Name} (${snapshot.val().StudentNumber})`;
            var ProfilePicture = (snapshot.val().profileUrl) ? snapshot.val().profileUrl : '../../assets/img/user.png';
            var CurrentMerits = (snapshot.val().TotalAwards) ? snapshot.val().TotalAwards : 'No Awards';

            var Points = parseInt(positiveMeritTotal) + parseInt(greenStampTotal) + parseInt(otherTotal)
    
            writeToElement('profile-name', NameLine);
            writeToElement('profile-points', '<strong>Points: </strong>' + Points);
            writeToElement('profile-currentmerits', `<strong>Current Merits: </strong>${CurrentMerits}`);
        
            document.getElementById('profile-picture').setAttribute('src', ProfilePicture);
        });
    } else {
        firebase.database().ref(`Users/Staff/${getUser()}/`).once('value', snapshot => {
            var NameLine = `${snapshot.val().Name} (${snapshot.val().StudentNumber})`;
            var ProfilePicture = (snapshot.val().profileUrl) ? snapshot.val().profileUrl : '../../assets/img/user.png';
    
            var Points = parseInt(positiveMeritTotal) + parseInt(greenStampTotal) + parseInt(otherTotal)

            writeToElement('profile-name', NameLine);
            writeToElement('profile-points', '<strong>Points: </strong>' + Points);
        
            document.getElementById('profile-picture').setAttribute('src', ProfilePicture);
        });
    }
}