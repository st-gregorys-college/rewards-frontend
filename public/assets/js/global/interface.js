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

    if (totalPoints) document.getElementById('recent-points-button').style = "display: block !important;";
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

            index++;
        });

        populateReasonOther();
    })
}

function loadStudentList() {
    const studentList = document.getElementById('student-list');

    studentList.innerHTML = '';

    for (i = 1; i <= 5; i++) {
        studentList.innerHTML += `
            <div class="accordion-item hidden" id="studentItem${i}">
                <h2 class="accordion-header" id="heading${i}">
                    <div class="accordion-button collapsed" style="cursor: pointer">
                        <div class="accordion-text" data-bs-toggle="collapse" data-bs-target="#collapse${i}" id="studentName${i}"></div>
                        <button class="btn btn-primary btn-sm" onclick="loadStudentProfile(this.id)" id="studentProfile${i}">Profile</button>
                    </div>
                </h2>
                <div id="collapse${i}" class="accordion-collapse collapse" data-bs-parent="#student-list">
                    <div class="accordion-body">
                        <form class="needs-validation" id="form${i}" novalidate>
                            <div class="row" style="margin: 0">
                                <div class="col-sm-4">
                                    <label for="reasonSelect${i}" class="form-label">Select Reason</label>
                                    <select type="button" id="reasonSelect${i}" class="form-select" onchange="showOtherReasonInput(this.id)" required>
                                        <option value="" hidden selected>Select...</option>
                                    </select>
                                    <div class="invalid-feedback">Please select a reason</div>
                                </div>
                                <div class="col-sm-6"></div>
                            </div>

                            <button class="btn btn-primary mt-3" id="save${i}">Save</button>
                        </form>
                    </div>
                </div>
            </div>`;
    }

    // Fetch all the forms we want to apply custom Bootstrap validation styles to
    const forms = document.querySelectorAll('.needs-validation');

    // Loop over them and prevent submission
    Array.prototype.slice.call(forms).forEach(form => {
        form.addEventListener('submit', event => {
            event.preventDefault();
            event.stopPropagation();

            if (form.checkValidity()) savePoints(form.id);

            form.classList.add('was-validated');
        }, false);
    });
}

function showOtherReasonInput(id) {
    const index = id.substring(id.length - 1);
    const form = document.getElementById(`form${index}`);
    const col = form.querySelectorAll('.col-sm-6')[0];
    const select = form.querySelectorAll('SELECT')[0];

    form.classList.add('was-validated');

    if (select.value == 'Other') {
        col.innerHTML += `
        <label for="otherReason${index}" class="form-label">Other</label>
        <input type="text" class="form-control" id="otherReason${index}" required maxlength="75" minlength="5" oninput="document.getElementById('form${index}').classList.add('was-validated')">
        <div class="invalid-feedback">Please enter a reason. Must be at least 5 characters</div>`;
    } else {
        col.innerHTML = "";
    }
}

async function loadReasons() {
    const reasons = await firebase.database().ref('/Items/Reasons/').once('value');

    for (i = 1; i <= 5; i++) {
        const dropdown = document.getElementById(`reasonSelect${i}`);

        reasons.forEach(reason => {
            dropdown.innerHTML += `<option value="${reason.val()}">${reason.val()}</option>`;
        });

        dropdown.innerHTML += `<option value="Other">Other</option>`;
    }
}

function showRedeemButtons() {
    var elements = document.getElementsByClassName("btn-redeem");

    for (i = 0; i < elements.length; i++) {
        elements[i].style.display = 'block';
    }
}

function showQRToast() {
    const toastItem = document.getElementsByClassName('toast')[0];
    const body = toastItem.querySelectorAll('.toast-body')[0];
    
    body.innerHTML = getLocalStorageItem('toast');
    const toast = new bootstrap.Toast(toastItem, { autohide: false });

    toast.show();

    setInterval(() => {
        removeLocalStorageItem('toast');
        toast.hide();
    }, 5000);
}