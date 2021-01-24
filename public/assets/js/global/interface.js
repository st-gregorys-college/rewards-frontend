//!  ------------------------------------------------------------------------------------------
//!
//!  interface.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * Loads the top ten students for the entire school and for individual year groups
 * as specified using the dropdown present on the card
 */
function displayTopTen() {
    hideElement('schoolTopTen-subHeading');

    const yearGroup = document.getElementById('cohortSelection').value;

    if (yearGroup === 'All') {
        getSchoolTopTen();
    } else {
        getYearTopTen();
    } 
}


/**
 * Gets 10 students across all year groups with the most points of the current year.
 */
function getSchoolTopTen() {
    firebase.database().ref('/Users/').orderByChild(getYear()).limitToLast(10).on('value', students => {
        let index = 10;

        for (i = 1; i < 11; i ++) {
            writeToElement(`top10InCohort-${i}-Name`, '');
            writeToElement(`top10InCohort-${i}-Points`, '');
            writeToElement(`top10InCohort-${i}-Year`, '');
        }

        showElement('last10PointsHeadings');
        showElement('schoolTopTen-subHeading'); // Initially shown and cancelled out when students are loaded
        showElement(`top-ten-year`); // This gets hidden for when specific year groups are specified

        students.forEach(student => {
            if (!student.val()[getYear()]) {
                hideElement('last10PointsHeadings');
                showElement('schoolTopTen-subHeading'); // Displays a message mentioning no students have received points yet
                hideElement(`top10InCohortUI-${index}`); // This hides the the other students and keeps the top 10 students on top
            } else {
                showElement('cohortSelection') // Since there are no students with points this year, there is no reason to show the selection
                hideElement('schoolTopTen-subHeading');
                showElement('last10PointsHeadings');
            }

            writeToElement(`top10InCohort-${index}-Name`, `<strong style="padding-right: 5px;">${index}.</strong> ${student.val().Name}`);
            writeToElement(`top10InCohort-${index}-Year`, student.val().YearGroup);
            writeToElement(`top10InCohort-${index}-Points`, student.val()[getYear()]);

            setElementAttribute(`top10InCohort-${index}-Name`, 'studentNumber', student.key);

            index--;
        });

        hideElement('schoolTopTen-Loader');
    });
}


/**
 * Gets 10 students in a specified year group with the most points of the current year
 */
function getYearTopTen() {
    const yearGroup = document.getElementById('cohortSelection').value; // Get selected year group

    firebase.database().ref('/Users/').orderByChild('YearGroup').equalTo(yearGroup).on('value', students => {
        for (i = 1; i < 11; i ++) {
            writeToElement(`top10InCohort-${i}-Name`, '');
            writeToElement(`top10InCohort-${i}-Points`, '');
            writeToElement(`top10InCohort-${i}-Year`, '');
        }

        hideElement(`top-ten-year`) // Year group header is not required

        // Get a list of all students in order from most points to least
        const tempTopTen = [];

        students.forEach(student => {
            if (!student.val()[getYear()]) return;

            tempTopTen.push(student.val());
        });

        tempTopTen.sort(sortArrayByKey(getYear(), 'desc'));

        // No students in the selected year group have points for this year
        if (!tempTopTen.length) {
            hideElement('last10PointsHeadings');
            showElement('schoolTopTen-subHeading'); // Displays a message mentioning no students have received points yet
            
            return;
        }

        let index = 1;

        showElement('last10PointsHeadings');

        // Display the top ten students
        tempTopTen.forEach(student => {
            writeToElement(`top10InCohort-${index}-Name`, `<strong>${index}.</strong>  ${student.Name}`);
            writeToElement(`top10InCohort-${index}-Points`, student[getYear()]);
            
            setElementAttribute(`top10InCohort-${index}-Name`, 'studentNumber', student.StudentNumber);

            showElement(`top10InCohortUI-${index}`);

            index++;
        });
    });
}


/**
 * Loads the elements responsible for displaying recent points and top ten students
 */
async function loadItemLists() {
    if (await isStudent()) {
        for (i = 1; i <= 10; i++) {
            document.getElementById(`loadRecentPoints-${i}`).innerHTML = `
            <div id="last10PointsUI-${i}">
                <div id="last10Points-${i}" class="topTen row">
                    <div id="last10Points-${i}-RecordedBy" class="col-3 truncate"></div>
                    <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                    <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
                </div>
            </div>`;
    
            document.getElementById(`loadTopTen-${i}`).innerHTML = `
            <div id="top10InCohortUI-${i}">
                <div id="top10InCohort-${i}" class="topTen row"> 
                    <div id="top10InCohort-${i}-Name" class="col-6 truncate"></div>
                    <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                    <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
                </div>
            </div>`;
        }
    } else {
        for (i = 1; i <= 10; i++) {
            document.getElementById(`loadRecentPoints-${i}`).innerHTML = `
            <div id="last10PointsUI-${i}">
                <div id="last10Points-${i}" class="topTen row">
                    <div id="last10Points-${i}-RecordedBy" class="col-3 truncate studentNameHover" onClick="loadStudentProfile('last10Points-${i}-RecordedBy')"></div>
                    <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                    <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
                </div>
            </div>`;
        

            document.getElementById(`loadTopTen-${i}`).innerHTML = `
            <div id="top10InCohortUI-${i}">
                <div id="top10InCohort-${i}" class="topTen row"> 
                    <div id="top10InCohort-${i}-Name" class="col-6 truncate studentNameHover" onClick="loadStudentProfile('top10InCohort-${i}-Name')"></div>
                    <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                    <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
                </div>
            </div>`;
        }
    }
}


/**
 * Show the recent points button if the student has points
 */
async function displayRecentPointsTotalButton() {
    const totalPoints = await (
        await firebase.database().ref(`/Users/${getUser()}/TotalPoints/`).once('value')
    ).val();

    if (totalPoints) document.getElementById('recent-points-button').style = "display: block; outline: none;";
}


/**
 * Automatically change the dropdown responsible for the stage challenge
 * graph to reflect the stage (year group groups) of the student
 */
async function updateStageChallengeDropdown() {
    const yearGroup = await (
        await firebase.database().ref(`/Users/${getUser()}/YearGroup`).once('value')
    ).val();

    const stageDropdown = document.getElementById('stageSelection');

    if (yearGroup == 11 || yearGroup == 12) return stageDropdown.value = "6";
    if (yearGroup == 9 || yearGroup == 10) return stageDropdown.value = "5";
    if (yearGroup == 7 || yearGroup == 8) return stageDropdown.value = "4";
}


/**
 * Gets all student logs and calculates the total for each category of point type
 * @param {String} student Students student number
 * @returns {Object} Grouped total of each category of point type
 */
async function getStudentTotaledPoints(student) {
    const logs = await firebase.database().ref(`/Logs/Students/${student}/`).once('value');
    let totals = {GreenStamps: 0, PositiveMerits: 0, RewardPoints: 0, Logs: []};
    
    logs.forEach(log => {
        let reason = log.val().Reason;
        let points = Math.floor(parseInt(log.val().Points));

        // Sort and total each type of log item
        if (reason === 'Positive Merit') {
            totals.PositiveMerits += points;
        } else if (reason === 'Green Stamp') {
            totals.GreenStamps += points;
        } else {
            totals.RewardPoints += points;
        }

        totals.Logs.push(log.val());
    });

    return totals;
}


/**
 * Determines what type of log item was clicked, either a green stamp or student.
 * Loads a profile of the student with their total points, this years points, profile
 * picture and a full history of all their logs
 */
async function loadStudentProfile(id) {
    const studentNumber = document.getElementById(id).getAttribute('studentnumber');

    // Determine if the log item is a green stamp class or student
    if (studentNumber === 'N/A') return await displayGreenStampStudents(id);

    const student = await (
        await firebase.database().ref(`/Users/${studentNumber}/`).once('value')
    ).val();

    writeToElement('profile-points-list', ''); // Clear existing values

    const totals = await getStudentTotaledPoints(studentNumber);

    totals.Logs.forEach(log => {
        log.Reason = log.Reason.replace(' x1', ''); // Some points are entered as x1. Removes this.
        if (log.Reason === 'Green Stamp') log.Reason = `${log.Reason} x${log.Points}`;
        
        document.getElementById('profile-points-list').innerHTML = `
            <div class="col-3 truncate no-padding">${formatStaffName(log.Staff)}</div>
            <div class="col-4 truncate no-padding">${log.Reason}</div>
            <div class="col-5 truncate no-padding">${new Date(log.Time).toString().substring(0, 24)}</div>
        ` + document.getElementById('profile-points-list').innerHTML;
    });

    writeToElement('profileModalLongTitle', `${student.Name.split(' ')[0]}'s Profile`);
    writeToElement('profile-yeargroup', `<strong>Year Group: </strong>${student.YearGroup}`);
    writeToElement('profile-name', `${student.Name} (${student.StudentNumber})`);
    writeToElement('profile-points', `<strong>${getYear()} Points: </strong>${student[getYear()] || 0}`);
    writeToElement('profile-total-points', `<strong>Total Points: </strong>${student.TotalPoints || 0}`);

    document.getElementById('profile-picture').setAttribute('src', student.ProfileURL || '/assets/img/user.png');

    // Reset data so that data from the last student doesn't come through.
    profileChart.config.data.datasets[0].data = [];

    profileChart.data.datasets[0].data[0] = totals.GreenStamps;
    profileChart.data.datasets[0].data[1] = totals.PositiveMerits;
    profileChart.data.datasets[0].data[2] = totals.RewardPoints;
    
    profileChart.update();

    clickElement('profileModalButton');
}


/**
 * Converts the lower case staff username to a formatted version
 * @param {String} user Username of a staff member
 * @returns {String} Formatted version of staff username
 */
function formatStaffName(user) {
    return `${user[0].toUpperCase()} ${user[1].toUpperCase() + user.substring(2)}`;
}


/**
 * Loads a list of students who were awarded green stamps in a particular entry.
 * Uses the timestamp of the entry to determine which logs are together with the 
 * main log the staff member has
 */
async function displayGreenStampStudents(elementID) {
    const homeroomCode = document.getElementById(elementID).innerText.split('Homeroom - ')[1];
    const awardedTime = parseInt(document.getElementById(elementID.substring(0, 15) + 'Time').getAttribute('fulltime'));

    const logs = await firebase.database().ref(`/Logs/GreenStamps/${getUser()}/`).orderByChild('Time').equalTo(awardedTime).once('value');

    writeToElement('homeroom-points-list', ''); // Clear out existing values

    // List of students cannot be displayed because previous timings were incorrect and did not match up.
    // This should be fixed in the future greenstamps that are given out.
    if (!logs.val()) {
        document.getElementById('homeroomModalText').innerHTML = `
            The timing of logs do not match and cannot be retrieved from the database. 
            This will be fixed for future greenstamps that are awarded.
            <br><br>
            If you require this data, please speak to IT.`;
    
        document.getElementById('homeroomModalLongTitle').innerText = `Cannot Retrieve Data`;

        return clickElement('homeroomModalButton');
    }

    // Students that were awarded greenstamps exist and can be displayed
    document.getElementById('homeroomModalText').innerHTML = `
        The following students in <strong>${homeroomCode}</strong> on <strong>${convertTime(new Date(awardedTime).toString().substring(0, 10))}</strong> were awarded green stamps.`;

    document.getElementById('homeroomModalLongTitle').innerText = `Homeroom ${homeroomCode}`;

    logs.forEach(log => {
        document.getElementById('homeroom-points-list').innerHTML += `
        <div class="list-padding">
            <div class="topTen row">
                <div class="col-6 truncate"><strong>${log.val().Student}</strong> (${log.val().StudentNumber})</div>
                <div class="col-6 truncate">Points: <strong>${log.val().Points}</strong></div>
            </div>
        </div>
        `;
    });

    clickElement('homeroomModalButton');
}


/**
 * Loads a list of reason items which are used to submit a reward point
 */
function loadDropdownItems() {
    firebase.database().ref('Items/Reasons/').on('value', reasons => {
        for (i = 0; i < 5; i ++) {
            writeToElement(`reasonDropdownMenu${i}`, '');
        }

        let index = 0;

        reasons.forEach(reason => {
            populateReasons(reason.val(), index);

            index ++;
        });

        populateReasonOther();
    })
}


// TODO: REFACTOR THE FOLLOWING CODE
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

function refreshAfterAddingPoints() {
    document.getElementById('inputField').value = "";
    clearAll();
}