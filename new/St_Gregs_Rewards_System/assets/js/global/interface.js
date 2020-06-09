//!  ------------------------------------------------------------------------------------------
//!
//!  interface.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function displayUserPoints() {
    if (isUserStudent(getUser())) {

        // Student points
        firebase.database().ref(`Users/Students/${getUser()}`).on('value', user => {
            var points = user.val().Points;
            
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
        if (childUser.val().isAdministrator) {
            writeToElement('userPoints', 'Administrator');

        } else if (childUser.val().isAdministrator == false) {
            writeToElement('userPoints', 'Staff');
        }
  
        // Hide horizontal loader
        hideElement(`navbar-loader`);
        showElement(`navbar-underline`);
      })
    }
}

function loadAvatar() {

    // Check if the user is a student
    if (isUserStudent(getUser())) {

        // Check if the student has a profile picture or not
        firebase.database().ref(`Users/Students/${getUser()}/profileUrl`).once('value', profileURL => {
            if (profileURL.val() != null) {
                document.getElementById('user-profile-image').style = `background-image: url(${profileURL.val()}); background-position: center; background-size: cover;`;

            } else {
                document.getElementById('user-profile-image').style = '';
                writeToElement('user-profile-text', getUserName().substring(0, 1));
            }
        });

    } else {
        firebase.database().ref(`Users/Staff/${getUser()}/profileUrl`).once('value', profileURL => {
            if (profileURL.val() != null) {
                document.getElementById('user-profile-image').style = `background-image: url(${profileURL.val()}); background-position: center; background-size: cover;`;

            } else {
                document.getElementById('user-profile-image').style = '';
                writeToElement('user-profile-text', getUserName().substring(0, 1));
            }
        });
    }
}

function getSchoolTopTen() {
    firebase.database().ref('Users/Students/').orderByChild('Points').limitToLast(10).on('value', user => {
        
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
            if (childSnapshot.val().Points != 0) {
                writeToElement(`top10InCohort-${index}-Name`, `<strong style="padding-right: 5px;">${index}.</strong> ${childSnapshot.val().Name}`);
                writeToElement(`top10InCohort-${index}-Year`, childSnapshot.val().YearGroup);
                writeToElement(`top10InCohort-${index}-Points`, childSnapshot.val().Points);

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
        var Points = childSnapshot.val().Points;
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
    })
  }

function displayRecentTransactions(studentArray, staffArray) {

    // Check to make sure the array contains elements
    if (studentArray.length < 1 || staffArray.length < 1) {
      if (isUserStudent(getUser())) {
        writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`);
      } else {
        writeToElement(`last10Points-subHeading`, `You have not given any points out yet...`);
      }
  
      // Hide loader
      showElement('last10Points-subHeading');
      hideElement('recentPoints-Loader');

    } else {
        if (isUserStudent(getUser)) {
            for (i = 0; i < studentArray.length -1; i++) {
                writeToElement(`last10Points-${i + 1}-RecordedBy`, studentArray[i].Staff);
                writeToElement(`last10Points-${i + 1}-Reason`, studentArray[i].Reason);
                writeToElement(`last10Points-${i + 1}-Time`, studentArray[i].Time);
            }
        } else {
            for (i = 0; i < staffArray.length -1; i++) {
                writeToElement(`last10Points-${i + 1}-RecordedBy`, staffArray[i].Student);
                writeToElement(`last10Points-${i + 1}-Reason`, staffArray[i].Reason);
                writeToElement(`last10Points-${i + 1}-Time`, staffArray[i].Time);
                
                setElementAttribute(`last10Points-${i + 1}-RecordedBy`, 'studentNumber', staffArray[i].StudentNumber);
            }
        }

        // Hide loader
        showElement('recentPoints-Headings');
        hideElement('recentPoints-Loader');
    }

    // Show last ten awarded points
    for (i = 1; i < 10; i++) {
        showElement(`last10PointsUI-${i}`);
    }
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
                    </>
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
                    </>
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
  
        // Change the selected dropdown item depending on the user's yeargroup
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
    // Load student 
    for (i = 0; i < 5; i ++) {
        writeToElement(`student-dropdown-${i}`, 
            `<div class="card collapse collapse-properties" id="studentObject${i}" style="display: block;">
                <div class="card-header" style="height: 46px; padding: 0px; border: none;">
                    <div class="studentNameSelection studentNameHover" id="studentName${i}" onclick="showDropDown(this.id.replace('studentName', ''))"></div>
                    <div class="student-search-buttons">
                        <button class="merit-button btn btn-primary btn-sm" style="margin-right: 10px; display: none;" id="meritButton${i}" onclick="showStudentMerit('meritButton${i}')">Merit</button>
                        <button class="profile-button btn btn-primary btn-sm" id="profileButton${i}" onclick="loadStudentProfile('profileButton${i}')">Profile</button>
                    </div>
                </div>
                <div class="card-body" id="studentInformation${i}" style="display: none;">
                    <p class="card-text" style="margin-bottom: 8px; display: none;">Points:</p>
                    <div class="dropdown" style="display: none;"></div>
                    <button class="btn btn-primary dropdown-toggle" type="button" id="coinDropDown${i}" style="display: none;" data-toggle="dropdown">Point Selection</button>
                    <div class="dropdown-menu" id="coinDropdownMenu${i}"></div>
                    <div class="input-properties input-coin" id="coinDisplayInput${i}" style="display: none;">
                        <div class="input-group mb-2">
                            <div class="input-group-prepend">
                                <div class="input-group-text">+</div>
                            </div>
                            <input type="number" class="form-control" id="coinInput${i}" max="50" placeholder="Other..." style="text-align: left; cursor: text;">
                        </div>
                    </div>
                    <div style="padding-top: 0px;">
                        <div>
                            <button class="btn btn-primary dropdown-toggle" type="button" id="reasonDropDown${i}" data-toggle="dropdown">Select Reason</button>
                            <div class="dropdown-menu" id="reasonDropdownMenu${i}">
                                
                            </div>
                        </div>
                        <input class="form-control input-reason input-properties" type="text" id="reasonField${i}" placeholder="Other..." style="display: none;">
                        <button class="btn btn-success btn-save" id="save${i}" style="margin-top: 15px;" onclick="updateStudentData(this.id.replace('save', ''))">Save</button>
                        <p class="error" id="error-text-save" style="display: none;"></p>
                    </div>
                </div>
            </div>`
        );

        // Focus on the search input field
        document.getElementById('inputField').focus();
    }
}

function loadDropdownItems() {
    var reasonIndex = 0;

    firebase.database().ref(`Items/Reasons/`).once('value', dropdowns => {
        dropdowns.forEach(dropdown => {
            populateReasons(dropdown.val(), reasonIndex);
            reasonIndex ++;
        });

        // Add a reason dropdown item to each dropdown menu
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
    });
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

function showRedeemButtons() {
    var elements = document.getElementsByClassName("btn-redeem");

    for (i = 0; i < elements.length; i++) {
        elements[i].style.display = 'block';
    }
}

function refreshAfterAddingPoints() {
    clearAll();
    clearInputValue('inputField');
}