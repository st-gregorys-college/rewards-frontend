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

        firebase.database().ref(`Logs/Students/${getUser()}`).limitToLast(100).once('value', logs => {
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
                    <div class="col-5 truncate no-padding">${log.val().Staff}</div>
                    <div class="col-4 truncate no-padding">${logReason}</div>
                    <div class="col-3 truncate no-padding">${log.val().Time.substring(0, 24)}</div>
                `
                + existingHTML;                
            });
            firebase.database().ref(`Users/Students/${getUser()}/TotalPoints/`).once('value', points => {
                updateProfileChart(positiveMeritTotal, greenStampTotal, otherTotal);
                loadProfile(positiveMeritTotal, greenStampTotal, otherTotal, points.val());
            });
        });

    } else {
        firebase.database().ref(`Logs/Staff/${getUser()}`).limitToLast(100).once('value', logs => {
            var greenStampTotal = 0;
            var positiveMeritTotal = 0;
            var otherTotal = 0;

            logs.forEach(log => {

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

                // Separate points for graph
                var logReason = log.val().Reason;
                
                var existingHTML = document.getElementById('profile-points-list').innerHTML;

                logReason = (log.val().Reason == 'Green Stamp') ? `${log.val().Reason} x${log.val().Points}` : log.val().Reason;

                document.getElementById('profile-points-list').innerHTML = `
                    <div class="col-5 truncate no-padding">${log.val().Student} (${log.val().StudentNumber})</div>
                    <div class="col-4 truncate no-padding">${logReason}</div>
                    <div class="col-3 truncate no-padding">${log.val().Time.substring(0, 10)} - ${log.val().Time.substring(16, 21)}</div>
                `
                + existingHTML;                
            });

            firebase.database().ref(`Users/Students/${getUser()}/TotalPoints/`).once('value', points => {
                updateProfileChart(parseInt(positiveMeritTotal), parseInt(greenStampTotal), parseInt(otherTotal));
                loadProfile(positiveMeritTotal, greenStampTotal, otherTotal, points.val());
            });
            
        });
    }
}

function loadProfile(positiveMeritTotal, greenStampTotal, otherTotal, totalNumberOfPoints) {

    // Get a snapshot of the student
    if (isUserStudent(getUser())) { 
        firebase.database().ref(`Users/Students/${getUser()}/`).once('value', snapshot => {
            var NameLine = `${snapshot.val().Name} (${snapshot.val().StudentNumber})`;
            var ProfilePicture = (snapshot.val().profileUrl) ? snapshot.val().profileUrl : '../../assets/img/user.png';
            var CurrentMerits = (snapshot.val().TotalAwards) ? snapshot.val().TotalAwards : 'No Awards';

            // var Points = parseInt(positiveMeritTotal) + parseInt(greenStampTotal) + parseInt(otherTotal);
    
            writeToElement('profile-name', NameLine);
            writeToElement('profile-points', '<strong>Points: </strong>' + totalNumberOfPoints);
            writeToElement('profile-currentmerits', `<strong>Current Merits: </strong>${CurrentMerits}`);
        
            document.getElementById('profile-picture').setAttribute('src', ProfilePicture);
        });
    } else {
        firebase.database().ref(`Users/Staff/${getUser()}/`).once('value', snapshot => {
            var NameLine = snapshot.key.toUpperCase();
            var ProfileInitials = NameLine.substring(0, 2);

            var Points = parseInt(positiveMeritTotal) + parseInt(greenStampTotal) + parseInt(otherTotal);

            writeToElement('profile-name', NameLine);
            writeToElement('profile-points', `<strong>Points Awarded: </strong>${Points}`);
            writeToElement('profile-picture', ProfileInitials);
        });
    }
}