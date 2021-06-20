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
async function displayTopTen() {
    hideElement('schoolTopTen-subHeading');

    const yearGroup = document.querySelector('#toptenDropdown').getAttribute('value');

    for (i = 1; i < 11; i ++) {
        writeToElement(`top10InCohort-${i}-Name`, '');
        writeToElement(`top10InCohort-${i}-Points`, '');
        writeToElement(`top10InCohort-${i}-Year`, '');
    }

    if (yearGroup === 'all') return getSchoolTopTen();

    getYearTopTen(yearGroup); 
}


/**
 * Gets 10 students across all year groups with the most points of the current year.
 */
async function getSchoolTopTen() {
    const students = await firebase.database().ref('/Users/').orderByChild(getYear()).limitToLast(10).once('value');

    showElement('last10PointsHeadings');
    showElement('schoolTopTen-subHeading'); // Initially shown and cancelled out when students are loaded
    showElement(`top-ten-year`); // This gets hidden for when specific year groups are specified

    let index = 10;

    students.forEach(student => {
        if (!student.val()[getYear()]) {
            hideElement('last10PointsHeadings');
            showElement('schoolTopTen-subHeading'); // Displays a message mentioning no students have received points yet
            hideElement(`top10InCohortUI-${index}`); // This hides the the other students and keeps the top 10 students on top
        } else {
            showElement('toptenDropdown') // Since there are no students with points this year, there is no reason to show the selection
            hideElement('schoolTopTen-subHeading');
            showElement('last10PointsHeadings');
        }

        writeToElement(`top10InCohort-${index}-Name`, `<strong style="padding-right: 5px;">${index}.</strong> ${student.val().Name}`);
        writeToElement(`top10InCohort-${index}-Year`, student.val().YearGroup);
        writeToElement(`top10InCohort-${index}-Points`, student.val()[getYear()]);

        setElementAttribute(`top10InCohort-${index}-Name`, 'studentNumber', student.key);

        index--;
    });
}


/**
 * Gets 10 students in a specified year group with the most points of the current year
 */
async function getYearTopTen(yearGroup) {
    const students = await firebase.database().ref('/Users/').orderByChild('YearGroup').equalTo(yearGroup).once('value');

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

    // Cut the array down to 10.
    tempTopTen.length = 10;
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
}


/**
 * Show the redeem reward buttons. Should be used when
 * students view the page. Staff are unable to redeem rewards.
 */
function loadRedeemRewardButtons() {
    const buttons = document.getElementsByClassName('btn-redeem');

    Array.prototype.slice.call(buttons).forEach(button => {
        button.classList.toggle('hidden');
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
 * Determines what type of log item was clicked, either a green stamp or student.
 * Loads a profile of the student with their total points, this years points, profile
 * picture and a full history of all their logs
 * 
 * @param {String} id Id of the element to attach the student number attribute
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

    document.getElementById('profileModalLongTitle').innerText = `${student.Name.split(' ')[0]}'s Profile`;

    if (await isSystemAdministrator() || await isAdministrator()) {
        document.getElementById('profile-data').innerHTML = `
        <p class="profile-item profile-name"><strong style="font-size: 14px;">${student.Name} (${student.StudentNumber})</strong></p>
        <p class="profile-item"><strong>${getYear()} Points:</strong> ${student[getYear()] || 0}</p>
        <p class="profile-item"><strong>Total/Points: </strong>${student.TotalPoints || 0} / ${student.Points || 0}</p>
        <p class="profile-item"><strong>Home Room: </strong>${student.HomeRoom}</p>
        <p class="profile-item"><strong>Year Group: </strong>${student.YearGroup}</p>
        <p class="profile-item"><strong>Rewards Redeemed: </strong>${student.RedeemedRewards || 0}</p>
        <p class="profile-item"><strong>Awards Earned: </strong>${student.TotalAwards || 0}</p>
    `;
    } else {
        document.getElementById('profile-data').innerHTML = `
        <p class="profile-item profile-name"><strong style="font-size: 14px;">${student.Name} (${student.StudentNumber})</strong></p>
        <p class="profile-item"><strong>${getYear()} Points:</strong> ${student[getYear()] || 0}</p>
        <p class="profile-item"><strong>Total Points: </strong>${student.TotalPoints || 0}</p>
        <p class="profile-item"><strong>Year Group: </strong>${student.YearGroup}</p>
    `;
    }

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
 * Loads a list of students who were awarded green stamps in a particular entry.
 * Uses the timestamp of the entry to determine which logs are together with the 
 * main log the staff member has
 * 
 * @param {String} id Id of the element to get the homeroom code from
 */
async function displayGreenStampStudents(id) {
    const homeroomCode = document.getElementById(id).innerText.split('Homeroom - ')[1];
    const awardedTime = parseInt(document.getElementById(id.substring(0, 15) + 'Time').getAttribute('fulltime'));

    const logs = await firebase.database().ref(`/Logs/GreenStamps/${getUser()}/`).orderByChild('Time').equalTo(awardedTime).once('value');

    writeToElement('homeroom-points-list', ''); // Clear out existing values

    // List of students cannot be displayed because previous timings were incorrect and did not match up.
    // This should be fixed in the future greenstamps that are given out.
    if (!logs.val()) {
        return showToast('Invalid Green Stamp Log', 'The timing of logs do not match and cannot be retrieved from the database.');
    }

    // Students that were awarded greenstamps exist and can be displayed
    document.getElementById('homeroomModalText').innerHTML = `
        The following students in <strong>${homeroomCode}</strong> on <strong>${convertTime(new Date(awardedTime).toString().substring(0, 10))}</strong> were awarded green stamps.`;

    document.getElementById('homeroomModalTitle').innerText = `Homeroom ${homeroomCode}`;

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


/**
 * Generates the 5 student list items for the search feature.
 * When a search is made, these are populated with student info
 */
async function loadStudentList() {
    const studentList = document.getElementById('studentList');

    studentList.innerHTML = '';

    for (i = 1; i <= 5; i++) {
        studentList.innerHTML += `
        <div class="accordion-item hidden" id="studentItem${i}">

            <!-- Header -->
            <h2 class="accordion-header" id="heading${i}">

                <!-- Button -->
                <div class="accordion-button collapsed">

                    <!-- Student Info -->
                    <div class="text-gray-800 col" id="studentName${i}" data-bs-toggle="collapse" data-bs-target="#collapse${i}"></div>

                    <!-- Profile Button -->
                    <button class="btn btn-primary-soft btn-xs col-auto" onclick="loadStudentProfile(this.id)" id="studentProfile${i}">Profile</button>
                </div>
            </h2>

            <!-- Body -->
            <div id="collapse${i}" class="accordion-collapse collapse" data-bs-parent="#studentList">

                <!-- Accordion Body -->
                <div class="accordion-body">

                    <!-- Form -->
                    <form class="needs-validation mb-0" id="form${i}" novalidate>

                        <!-- Row -->
                        <div class="row mb-6">

                            <!-- Reason -->
                            <div class="col-sm-4">

                                <!-- Label -->
                                <label for="reasonSelect${i}" class="form-label">Select Reason</label>

                                <!-- Dropdown -->
                                <select type="button" id="reasonSelect${i}" class="form-select form-select-sm" onchange="showOtherReasonInput(this.id)" required>
                                    <option value="" hidden selected>Select...</option>
                                </select>
                                
                                <!-- Error -->
                                <div class="invalid-feedback">Please select a reason</div>
                            </div>

                            <!-- Points -->
                            <div class="col-sm-2 ${(await isSystemAdministrator() || await isStudentServices()) ? '' : 'hidden'}" id="pointsFieldItem${i}">

                                <!-- Label -->
                                <label for="pointsField${i}" class="form-label">Points</label>

                                <!-- Input -->
                                <input type="number" id="pointsField${i}" class="form-control form-control-sm" max="15" min="1" value="1" required>
                                
                                <!-- Error -->
                                <div class="invalid-feedback">Please select a value between 1 and 15</div>
                            </div>

                            <!-- Other -->
                            <div class="col-sm-4"></div>
                        </div>
                        
                        <!-- Save Button -->
                        <button class="btn btn-primary btn-xs" id="save${i}">Apply</button>
                    </form>
                </div>
            </div>
        </div>`;
    }

    // Fetch all the forms we want to apply custom Bootstrap validation styles to
    const forms = document.querySelectorAll('.needs-validation');

    // Loop over them and prevent submission (page reload from submit method)
    Array.prototype.slice.call(forms).forEach(form => {
        form.addEventListener('submit', event => {
            event.preventDefault();
            event.stopPropagation();

            if (form.checkValidity()) savePoints(form.id);

            form.classList.add('was-validated');
        }, false);
    });

    await loadReasons();
}


/**
 * If the user selects "Other" in the select input, a Other Reason input will show
 * 
 * @param {String} id ID of the select input for a particular student item
 */
function showOtherReasonInput(id) {
    const index = id.substring(id.length - 1);
    const form = document.getElementById(`form${index}`);
    const col = form.querySelectorAll('.col-sm-4')[1];
    const select = form.querySelectorAll('SELECT')[0];

    form.classList.add('was-validated');

    if (select.value == 'Other') {
        col.innerHTML += `
        <label for="otherReason${index}" class="form-label">Reason</label>
        <input type="text" class="form-control" id="otherReason${index}" required maxlength="75" minlength="5" oninput="document.getElementById('form${index}').classList.add('was-validated')">
        <div class="invalid-feedback">Please enter a reason. Must be at least 5 characters</div>`;
    } else {
        col.innerHTML = "";
    }
}


/**
 * Get the list of reason items and add them to each of the student reason dropdowns
 */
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


/**
 * Checks local storage to determine the need for displaying a toast
 * The local storage is populated before the previous page reload
 */
function toastHandler() {
    const toastQR = getLocalStorageItem('toast-qr');
    const page = document.getElementById('toast-container');

    page.innerHTML = `
        <div class="position-relative">
            <div class="toast-container position-absolute top-0 end-0 p-3"></div>
        </div>`;

    if (toastQR) {
        showToast('Points Successfully Added', toastQR);
        return removeLocalStorageItem('toast-qr');
    }
}


/**
 * Handles the state of the toast. Displays the data in the toast
 * and shows it with an automatic hide delay
 * 
 * @param {String} head Heading text
 * @param {String} body Body content
 */
function showToast(head, body) {
    const toast = document.createElement('div');

    // Create new toast
    toast.classList = 'toast';
    toast.setAttribute('data-bs-delay', 5000);
    toast.innerHTML = `
        <div class="toast-header">
            <strong class="me-auto text-dark">${head}</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body">${body}</div>
    `;

    // Add toast to container
    document.querySelector('.toast-container').appendChild(toast);
    
    // Show toast with autohide
    new bootstrap.Toast(toast, { autohide: true }).show();
}


/**
 * Populates the data for all graphs on the dashboard page
 */
async function populateDashboardGraphs() {
    await firebase.database().ref('/Users/').on('value', students => {
        const totals = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};
        const housePoints = {MOLLOY: 0, LAURENTIAN: 0, DONOVAN: 0, KILIAN: 0}

        students.forEach(student => {
            
            if (!student.val()[getYear()]) return;
            totals[`Year${student.val().YearGroup}`] += Math.floor(parseInt(student.val()[getYear()]));
            housePoints[student.val().House] += Math.floor(parseInt(student.val()[getYear()]));
        });

        populateStageChallengeGraph(totals);
        populateYearTotalsGraph(totals);
        populateHouseTotalsGraph(housePoints);
    });
}


/**
 * Populates the data for the stage challenge graph
 * 
 * @param {Object} yearGroupTotals Calculated totals of each year groups points
 */
function populateStageChallengeGraph(yearGroupTotals) {
    const stageGroups = {4: [7 ,8], 5: [9, 10], 6: [11, 12]};
    const stageDropdown = document.getElementById('stageSelection').value;
    const selectedStage = stageGroups[stageDropdown];
    
    stageChart.data.labels = [`Year ${selectedStage[0]}`, `Year ${selectedStage[1]}`];

    stageChart.data.datasets[0].data[0] = yearGroupTotals[`Year${selectedStage[0]}`];
    stageChart.data.datasets[0].data[1] = yearGroupTotals[`Year${selectedStage[1]}`];

    // Change the colours of the bar depending on which year group has the most points
    // The year group with the most points will have a maroon bar
    if (selectedStage[0] < selectedStage[1]) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(123, 180, 223, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(136, 0, 36)','rgba(123, 180, 223)'];
    } else if (selectedStage[0] > selectedStage[1]) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(123, 180, 223)','rgba(136, 0, 36)'];
    } else {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = 'rgba(136, 0, 36)';
    }

    stageChart.update();

    document.getElementById('stageChallengeChart').style = 'display: flex !important';
}


/**
 * Populates the data for the year totals graph
 * 
 * @param {Object} yearGroupTotals Calculated totals of each year groups points      
 */
function populateYearTotalsGraph(yearGroupTotals) {
    for (i = 0; i <= 5; i++) {
        yearChart.data.datasets[0].data[i] = yearGroupTotals[`Year${i + 7}`];
    }

    yearChart.update();

    document.getElementById('yearTotalsChart').style = 'display: flex !important';
}

/**
 * Populates the data for the house totals graph
 * 
 * @param {Object} houseTotals Calculated totals of each sporting houses points
 */
function populateHouseTotalsGraph(houseTotals) {
    houseChart.data.datasets[0].data[0] = houseTotals['MOLLOY'];
    houseChart.data.datasets[0].data[1] = houseTotals['LAURENTIAN'];
    houseChart.data.datasets[0].data[2] = houseTotals['DONOVAN'];
    houseChart.data.datasets[0].data[3] = houseTotals['KILIAN'];

    houseChart.update();

    document.getElementById('houseTotalsChart').style = 'display: flex !important';
}


/**
 * Gets the last 10 logs for students and staff. Updates the student graph to show their
 * points allocation.
 * Students logs and graph are not automatically updating, staff logs are
 * automatically updating.
 * I think staff only need auto updates as they are awarding points and should see
 * changes to reflect their actions to ensure it went through correctly. Students on the
 * other hand can just refresh the page to get these updates.
 */
async function getRecentStudentLogs() {
    if (await isStudent()) {
        const totals = await getStudentTotaledPoints(getUser());

        // Student has no logs, and therefore no points either
        if (!totals.Logs.length) {
            writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`);
            showElement('last10Points-subHeading');
            return hideElement('recentPoints-Headings');
        }

        // Update chart values
        totalsChart.data.datasets[0].data[0] = totals.GreenStamps;
        totalsChart.data.datasets[0].data[1] = totals.PositiveMerits;
        totalsChart.data.datasets[0].data[2] = totals.RewardPoints;

        totalsChart.update();

        hideElement('last10Points-subHeading');
        showElement('recentPoints-Headings');

        // Display a list of the 10 most recent logs
        let index = 1;

        totals.Logs.reverse();

        totals.Logs.forEach(log => {
            if (index === 10) return; // Only show 10 logs

            log.Reason = log.Reason.replace(' x1', ''); // Some points are entered as x1. Removes this.
            if (log.Reason === 'Green Stamp') log.Reason = `${log.Reason} x${log.Points}`;

            writeToElement(`last10Points-${index}-RecordedBy`, formatStaffName(log.Staff));
            writeToElement(`last10Points-${index}-Reason`, log.Reason);
            writeToElement(`last10Points-${index}-Time`, new Date(log.Time).toString().substring(0, 10));

            // Show last ten points item
            showElement(`loadRecentPoints-${index}`);
            showElement(`last10PointsUI-${index}`);

            index++;
        });
    } else {
        firebase.database().ref(`/Logs/Staff/${getUser()}/`).limitToLast(10).on('value', logs => {
            for (i = 1; i <= 10; i++) {
                writeToElement(`last10Points-${i}-RecordedBy`, '');
                writeToElement(`last10Points-${i}-Reason`, '');
                writeToElement(`last10Points-${i}-Time`, '');
            }

            if (!logs.val()) {
                writeToElement(`last10Points-subHeading`, `You haven't awarded any points to students yet...`);
                showElement('last10Points-subHeading');
                return hideElement('recentPoints-Headings');
            }

            hideElement('last10Points-subHeading');
            showElement('recentPoints-Headings');

            // Display a list of 10 most recent logs
            let index = Object.keys(logs.val()).length || 10;

            logs.forEach(log => {
                log = log.val();

                if (index === 0) return; // Only show 10 logs

                log.Reason = log.Reason.replace(' x1', ''); // Some points are entered as x1. Removes this.
                if (log.Reason === 'Green Stamp') log.Reason = `${log.Reason} x${log.Points}`;

                writeToElement(`last10Points-${index}-RecordedBy`, log.Student);
                writeToElement(`last10Points-${index}-Reason`, log.Reason);
                writeToElement(`last10Points-${index}-Time`, new Date(log.Time).toString().substring(0, 10));

                setElementAttribute(`last10Points-${index}-Time`, 'fulltime', log.Time);
                setElementAttribute(`last10Points-${index}-RecordedBy`, 'studentNumber', log.StudentNumber);

                // Show last ten points item
                showElement(`last10PointsUI-${index}`);

                index--;
            });
        });
    }
}


// TODO: REFACTOR
//! I THINK WE COULD JUST REMOVE THIS.
function switchTableAndChart(heading) {

    // Change Stage Challenge chart view
    if (heading == "stageChallenge") {

        // Show chart
        if (document.getElementById('stageChallengeChart').style.display === 'none') {
            populateDashboardGraphs();

            document.getElementById('stageChallengeChart').style = 'display: flex !important';
            document.getElementById('stageChallengeToggle').innerText = 'View Table';

            hideElement('stageChallengeTotals');
        } else  {
            hideElement('stageChallengeChart');

            document.getElementById('stageChallengeTotals').style = 'display: flex !important';
            document.getElementById('stageChallengeToggle').innerText = 'View Graph';
        }
    }

    // Change Total Points chart view
    if (heading == "totalPoints") {

        // Show chart
        if (document.getElementById('totalsChart').style.display === 'none') {
            document.getElementById('totalsChart').style = 'display: flex !important';
            document.getElementById('recent-points-button').innerText = 'View Recents';
            document.getElementById('recentPoints-Headings').style = 'display: none !important';

            hideElement('recent-points-list');
            totalsChart.update();
        } else  {
            hideElement('totalsChart');

            document.getElementById('recent-points-list').style = 'display: block !important';
            document.getElementById('recent-points-button').innerText = 'View Totals';
            document.getElementById('recentPoints-Headings').style = 'display: block !important';
        }
    }
}