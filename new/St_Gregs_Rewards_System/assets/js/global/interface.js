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
      firebase.database().ref(`Users/Staff/${getUser()}`).on('value', user => {
        
        // Show user type
        if (user.val().isAdministrator) {
            writeToElement('userPoints', 'Administrator');

        } else if (user.val().isAdministrator == false) {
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

function refreshAfterAddingPoints() {
    clearAll();
    clearInputValue('inputField');
}