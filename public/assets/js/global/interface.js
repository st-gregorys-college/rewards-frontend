//!  ------------------------------------------------------------------------------------------
//!
//!  interface.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function displayUserPoints() {
    if (isUserStudent(getUser())) {

        // Student points
        firebase.database().ref(`Users/Students/${getUser()}`).on('value', user => {
            var points = 0;

            if (user.val().Points.toString().includes('.')) {
                points = parseFloat(user.val().Points) - 0.5;
            } else {
                points = parseInt(user.val().Points)
            }            
            
            // Show user's points in navbar
            writeToElement('userPoints', `Points: ${points}`);

            // Hide horizontal loader
            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);
        })
    } else {

      // Check administrators and staff
      firebase.database().ref(`Users/Staff/${getUser()}`).on('value', childUser => {
        
        // Show user type
        if (childUser.val() != null) {
            if (childUser.val().isAdministrator) {
                writeToElement('userPoints', 'System Administrator');
            
            } else if (childUser.val().isAdministrator == false) {
                writeToElement('userPoints', 'Staff');

                // Check if user is also a year coordinator
                if (childUser.val().YearCoordinator != null) {
                    writeToElement('userPoints', `Year ${childUser.val().YearCoordinator} Coordinator`);
                }

                if (childUser.val().StudentServices) {
                    writeToElement('userPoints', 'Student Services');
                }
            }
        }
  
        // Hide horizontal loader
        hideElement(`navbar-loader`);
        showElement(`navbar-underline`);
      });
    }

    // Show revert back to default user dropdown item
    if (getLocalStorageItem('temporaryUser')) {
        document.getElementById('dropdown-menu').innerHTML = `
            <a class="dropdown-item" href="#" onclick="revertUserBack()">Revert User</a>
            <div class="dropdown-divider"></div>` 

        + document.getElementById('dropdown-menu').innerHTML;
    }
}

function loadAvatar() {

    // Check if the user is a student
    if (isUserStudent(getUser())) {

        // Check if the student has a profile picture or not
        firebase.database().ref(`Users/Students/${getUser()}/profileUrl`).once('value', profileURL => {
            if (profileURL.val() != null) {
                document.getElementById('user-profile-avatar').style = `background-image: url(${profileURL.val()}); outline: 0;`;

            } else {
                writeToElement('user-profile-avatar', getUserName().substring(0, 1).toUpperCase());
            }
        });

    } else {
        writeToElement('user-profile-avatar', getUserName().substring(0, 1).toUpperCase());
    }
}

function getSchoolTopTen() {
    firebase.database().ref('Users/Students/').orderByChild('TotalPoints').limitToLast(10).on('value', user => {

        // Reset existing values
        for (i = 1; i < 11; i ++) {
            writeToElement(`top10InCohort-${i}-Name`, '');
            writeToElement(`top10InCohort-${i}-Points`, '');
            writeToElement(`top10InCohort-${i}-Year`, '');
        }

        // Hide subheadings
        hideElement('schoolTopTen-subHeading');

        var index = 10;
        var zeroIndex = 0;
        
        // Show top ten list
        for (i = 1; i <= 10; i++) {
            showElement(`top10InCohortUI-${i}`);
        }
        
        // Show yeargroup column
        showElement(`top-ten-year`);

        // Populate top ten list
        user.forEach(function(childSnapshot) {

            // Make sure the user has points
            if (childSnapshot.val().TotalPoints != 0) {
                writeToElement(`top10InCohort-${index}-Name`, `<strong style="padding-right: 5px;">${index}.</strong> ${childSnapshot.val().Name}`);
                writeToElement(`top10InCohort-${index}-Year`, childSnapshot.val().YearGroup);
                writeToElement(`top10InCohort-${index}-Points`, childSnapshot.val().TotalPoints);

                setElementAttribute(`top10InCohort-${index}-Name`, 'studentNumber', childSnapshot.val().StudentNumber);
            } else {
                zeroIndex++;
            }
            index --;
        });

        // 
        if (zeroIndex >= 10) {
        showElement('schoolTopTen-subHeading');
        hideElement('last10PointsHeadings');

        } else {
        hideElement('schoolTopTen-subHeading');
        showElement('last10PointsHeadings');
        }
        
        // Hide loader
        showElement('cohortSelectionDropdown');
        hideElement('schoolTopTen-Loader');
    });
}

function populateTopTen() {
    var e = document.getElementById('cohortSelection');
    var selectedYearGroup = e.options[e.selectedIndex].value;
    
    // Wipe out existing values
    for (i = 1; i < 11; i ++) {
      writeToElement(`top10InCohort-${i}-Name`, '');
      writeToElement(`top10InCohort-${i}-Points`, '');
      writeToElement(`top10InCohort-${i}-Year`, '');
    }

    // Hide subheadings
    hideElement('schoolTopTen-subHeading')
  
    if (selectedYearGroup == "All") {
      getSchoolTopTen()
    } else {
      getCohortTop10()
    }
}

function getCohortTop10() {
    firebase.database().ref('Users/Students/').on('value', students => {
        var yearXStudents = [];
        var index = 0;
        var e = document.getElementById('cohortSelection');
        var selectedYearGroup = e.options[e.selectedIndex].value;
        
        // Show list and headings
        hideElement(`top-ten-year`)
        showElement('last10PointsHeadings')

        // Sort through each student and get the top ten
        students.forEach(function(childSnapshot) {
        var Name = childSnapshot.val().Name;
        var Points = childSnapshot.val().TotalPoints;
        var YearGroup = childSnapshot.val().YearGroup;
        var StudentNumber = childSnapshot.val().StudentNumber;

        // Add students to object if they are the year group specified by the dropdown
        if (childSnapshot.val().YearGroup == selectedYearGroup) {
            yearXStudents[index] = {Name: Name, Points: Points, Year: YearGroup, StudentNumber: StudentNumber};
            
            index ++;
        }

            // Sort students based on their points in descending order
            yearXStudents.sort(sortArrayByKey("Points", "desc"));
        });
  
      for (i = 1; i <= 10; i ++) {
        writeToElement(`top10InCohort-${i}-Name`, `${i}.  ${yearXStudents[i-1].Name}`);
        writeToElement(`top10InCohort-${i}-Points`, yearXStudents[i-1].Points);
        
        setElementAttribute(`top10InCohort-${i}-Name`, 'studentNumber', yearXStudents[i - 1].StudentNumber);
      }
    });
}

function loadItemLists() {
    
    // Load student lists
    if (isUserStudent(getUser())) {
        for (i = 1; i <= 10; i++) {
            writeToElement(`loadRecentPoints-${i}`, 
                `<div id="last10PointsUI-${i}">
                    <div id="last10Points-${i}" class="topTen row">
                        <div id="last10Points-${i}-RecordedBy" class="col-3 truncate"></div>
                        <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                        <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
                    </div>
                </div>`
            );
    
            writeToElement(`loadTopTen-${i}`,  
                `<div id="top10InCohortUI-${i}">
                    <div id="top10InCohort-${i}" class="topTen row"> 
                        <div id="top10InCohort-${i}-Name" class="col-6 truncate"></div>
                        <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                        <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
                    </div>
                </div>`
            );
        }
    } else {
        for (i = 1; i <= 10; i++) {
            writeToElement(`loadRecentPoints-${i}`,
                `<div id="last10PointsUI-${i}">
                    <div id="last10Points-${i}" class="topTen row">
                        <div id="last10Points-${i}-RecordedBy" class="col-3 truncate studentNameHover" onClick="loadStudentProfile('last10Points-${i}-RecordedBy')"></div>
                        <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                        <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
                    </div>
                </div>`
            );
        

            writeToElement(`loadTopTen-${i}`,
                `<div id="top10InCohortUI-${i}">
                    <div id="top10InCohort-${i}" class="topTen row"> 
                        <div id="top10InCohort-${i}-Name" class="col-6 truncate studentNameHover" onClick="loadStudentProfile('top10InCohort-${i}-Name')"></div>
                        <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                        <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
                    </div>
                </div>`
            );
        }
    }
}

function enableTotalsButton() {
    firebase.database().ref(`Users/Students/${getUser()}/Points`).on('value', points => {
        if (points.val() == 0) {
            document.getElementById('recent-points-button').style = "display: none; outline: none;";
        } else {
            document.getElementById('recent-points-button').style = "display: block; outline: none;";
        }
    })
  }
  
  function changeStageChallengeDropdown() {
    firebase.database().ref(`Users/Students/${getUser()}`).once('value', user => {
        var yearGroup = user.val().YearGroup;
        var dropdown = document.getElementById('stageSelection');
  
        // Change the selected dropdown item depending on the user's year group
        if (yearGroup == 12 || yearGroup == 11) {
            dropdown.value = "6";

        } else if (yearGroup == 10 || yearGroup == 9) {
            dropdown.value = "5";

        } else if (yearGroup == 8 || yearGroup == 7) {
            dropdown.value = "4";
        }
    })
}

function loadSearchInterface() {
    for (i = 0; i < 5; i ++) {
        document.getElementById(`student-dropdown-${i}`).innerHTML += ` 
        <div class="card collapse collapse-properties" id="studentObject${i}" style="display: block;">
            <div class="card-header" style="height: 46px; padding: 0px; border: none;">
                <div class="studentNameSelection studentNameHover" id="studentName${i}" onclick="showDropDown(this.id.replace('studentName', ''))"></div>
                <div class="student-search-buttons">
                    <button class="merit-button btn btn-primary btn-sm" style="margin-right: 10px; display: none;" id="meritButton${i}" onclick="showStudentMerit('meritButton${i}')">Merit</button>
                    <button class="profile-button btn btn-primary btn-sm" id="profileButton${i}" onclick="loadStudentProfile('profileButton${i}')">Profile</button>
                </div>
            </div>
            <div class="card-body" id="studentInformation${i}" style="display: none;">
                <p class="card-text" id="points-text" style="margin-bottom: 8px; display: none;">Points:</p>
                <div class="dropdown" style="display: none;"></div>
                <button class="btn btn-primary dropdown-toggle" type="button" id="coinDropDown${i}" style="display: none;" data-toggle="dropdown">Point Selection</button>
                <div class="dropdown-menu" id="coinDropdownMenu${i}"></div>
                <div class="input-properties input-coin" id="coinDisplayInput${i}" style="display: none;">
                    <div class="input-group mb-2">
                        <div class="input-group-prepend">
                            <div class="input-group-text">+</div>
                        </div>
                        <input type="number" class="form-control" id="coinInput${i}" max="15" style="text-align: left; cursor: text;" value="1">
                    </div>
                </div>
                <div style="padding-top: 0px;">
                    <div>
                        <button class="btn btn-primary dropdown-toggle" type="button" id="reasonDropDown${i}" data-toggle="dropdown">Select Reason</button>
                        <div class="dropdown-menu" id="reasonDropdownMenu${i}">
                            
                        </div>
                    </div>
                    <input class="form-control input-reason input-properties" type="text" id="reasonField${i}" placeholder="Other..." style="display: none;">
                    <button class="btn btn-success btn-save" id="save${i}" style="margin-top: 15px;" onclick="savePoints(this.id.replace('save', ''))">Save</button>
                    <p class="error" id="error-text-save" style="display: none;"></p>
                </div>
            </div>
        </div>`

        if (getUser() == 'dsherd' || getUser() == 'rbisset'){
            showElement("points-text");
            showElement(`coinDisplayInput${i}`)
        }

        // Multi Student Search Student Dropdowns
        document.getElementById(`multi-student-dropdown-${i}`).innerHTML += `
        <div class="card collapse collapse-properties" id="multiStudentObject${i}" style="display: block;">
            <div class="card-header" style="height: 46px; padding: 0px; border: none;">
                <div class="studentNameSelection studentNameHover" id="multiStudentName${i}" onclick="selectMultiStudent(this.id)"></div>
                <div class="student-search-buttons">
                    <button class="profile-button btn btn-primary btn-sm" id="multiProfileButton${i}" onclick="loadStudentProfile('multiProfileButton${i}')">Profile</button>
                </div>
            </div>
        </div>`

        // Focus on the search input field
        document.getElementById('inputField').focus();
    }
}

function loadDropdownItems() {
    var reasonIndex = 0;

    firebase.database().ref('Items/Reasons/').on('value', reasons => {
        for (count = 0; count < 5; count ++) {
            writeToElement(`reasonDropdownMenu${count}`, '');
        }

        reasons.forEach(function(reason) {
            populateReasons(reason.val(), reasonIndex);
            reasonIndex ++;
        })

        populateReasonOther();
    })
}

function populateReasons(item, index) {
    for (count = 0; count < 5; count ++) {
        var a = document.createElement('A');
        a.className = 'dropdown-item';
        a.style = 'cursor: pointer;';
        a.innerText = item;
        a.id = 'reasonItem' + index;
        document.getElementById('reasonDropdownMenu' + count).appendChild(a);

        a.addEventListener('click', function() {
            for (i = 0; i < 5; i++) {
                document.getElementById('reasonField' + i).style = 'display: none';
                document.getElementById('reasonDropDown' + i).innerText = "Reason: " + item;
            }
        })
    }
}

function populateReasonOther() {
    for (i = 0; i < 5; i ++) {
        var div0 = document.createElement('DIV');
        div0.className = 'dropdown-divider';
        document.getElementById('reasonDropdownMenu' + i).appendChild(div0);

        var a1 = document.createElement('A');
        a1.className = 'dropdown-item';
        a1.style = 'cursor: pointer';
        a1.innerText = 'Other';
        document.getElementById('reasonDropdownMenu' + i).appendChild(a1);
        a1.addEventListener('click', function() {
            showReasonInput();
        })
    }
}

function showRedeemButtons() {
    var elements = document.getElementsByClassName("btn-redeem");

    for (i = 0; i < elements.length; i++) {
        elements[i].style.display = 'block';
    }
}

function loadStudentProfile(id) {
    var studentNumber = document.getElementById(id).getAttribute('studentnumber');

    // Make sure user is a student
    if (studentNumber != 'N/A') {

        // Get a snapshot of the student
        firebase.database().ref(`Users/Students/${studentNumber}/`).once('value', snapshot => { 
            var modalHeader = `${snapshot.val().Name.substring(0, snapshot.val().Name.indexOf(' '))}'s Profile`;
            var NameLine = `${snapshot.val().Name} (${snapshot.val().StudentNumber})`;
            var Notifications = `<strong>Notifications: </strong>${(snapshot.val().fcmToken) ? 'Enabled' : 'Disabled'}`;
            var YearGroup = `<strong>Year: </strong> ${snapshot.val().YearGroup}`;
            var ProfilePicture = (snapshot.val().profileUrl) ? snapshot.val().profileUrl : '../../assets/img/user.png';
            var LastLogon = (snapshot.val().lastLogon) ? `<strong>Logon: </strong>${snapshot.val().lastLogon}` : '<strong>Logon: </strong>No Prior Logins';
    
            // Get snapshot of the user's logs
            firebase.database().ref(`Logs/Students/${studentNumber}`).once('value', logs => {
                var greenStampTotal = 0;
                var positiveMeritTotal = 0;
                var otherTotal = 0;

                // Clear points list
                writeToElement('profile-points-list', '');
    
                // Separate points for graph
                logs.forEach(log => {    
                    var logReason = log.val().Reason;
    
                    // Sort each log item depending on their the reason points
                    if (logReason == 'Positive Merit') {
                        positiveMeritTotal += positiveMeritValue;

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

                var Points = parseInt(positiveMeritTotal) + parseInt(greenStampTotal) + parseInt(otherTotal)

                writeToElement('profileModalLongTitle', modalHeader);
                writeToElement('profile-yeargroup', YearGroup);
                writeToElement('profile-name', NameLine);
                writeToElement('profile-points', '<strong>Points: </strong>' + Points);
                writeToElement('profile-notifications', Notifications);
                writeToElement('profile-lastlogon', LastLogon);
            });
            
            document.getElementById('profile-picture').setAttribute('src', ProfilePicture);

        })
       
        clickElement('profileModalButton');
    
    } else {
        // Homeroom students
        var homeroomCode = document.getElementById(id).innerText.split('Homeroom - ')[1];
        var awardedTime = document.getElementById(id.substring(0, 15) + 'Time').getAttribute('fulltime');

        // Get a list of the students who received green stamps
        firebase.database().ref(`Logs/Greenstamps/${getUser()}`).orderByChild('Time').equalTo(awardedTime).once('value', logs => {
            
            // Clear existing values
            writeToElement('homeroom-points-list', '');

            if (logs.val()) {
                writeToElement('homeroomModalText', `The following students in <strong>${homeroomCode}</strong> on <strong>${convertTime(awardedTime.substring(0, 10))}</strong> were awarded green stamps.`);
                writeToElement('homeroomModalLongTitle', `Homeroom ${homeroomCode}`);

                logs.forEach(log => {
                    document.getElementById('homeroom-points-list').innerHTML += 
                    `
                    <div class="list-padding">
                        <div class="topTen row">
                            <div class="col-6 truncate"><strong>${log.val().Student}</strong> (${log.val().StudentNumber})</div>
                            <div class="col-6 truncate">Points: <strong>${log.val().Points}</strong></div>
                        </div>
                    </div>
                    `
                });

                clickElement('homeroomModalButton');
            } else {
                writeToElement('homeroomModalText', `The timing of logs do not match and cannot be retrieved from the database. This will be fixed for future greenstamps that are awarded. <br><br>If you require this data, please speak to IT.`);
                writeToElement('homeroomModalLongTitle', `Cannot Retrieve Data`);

                clickElement('homeroomModalButton');
            }
        });
    }
}

function refreshAfterAddingPoints() {
    clearInputValue('inputField');
    clearAll();
}