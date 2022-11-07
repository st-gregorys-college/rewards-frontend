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
    const selectedCohort = document.getElementById('cohortSelection').value;
    const selectedMode = document.getElementById('modeSelection').value;

    const formattedList = [];
    const pointsMode = (selectedMode === 'current' ? getYear() : 'Points');

    if (selectedCohort === 'All') {
        const students = await firebase.database().ref('/Users/').orderByChild(pointsMode).limitToLast(10).once('value');

        students.forEach(student => {
            formattedList.unshift(student.val());
        });
    } else {
        const students = await firebase.database().ref('/Users/').orderByChild('YearGroup').equalTo(selectedCohort).once('value');

        students.forEach(student => {
            formattedList.push(student.val());
        });

        formattedList.length = 10;
        formattedList.sort(sortArrayByKey(pointsMode, 'desc'));
    }

    const placings = ['st', 'nd', 'th', 'th', 'th', 'th', 'th', 'th', 'th', 'th'];

    formattedList.forEach(async (student, index) => {
        const { Name, YearGroup, House, StudentNumber } = student;

        document.getElementById(`topTenListItem${index + 1}`).setAttribute('studentnumber', StudentNumber);
        document.getElementById(`topTenListItem${index + 1}`).innerHTML = `
            <div class="list-group-item d-flex align-items-center" onclick="loadStudentProfile('topTenListItem${index + 1}')">
                <div class="col-auto place">${index + 1}<sup>${placings[index]}</sup></div>
                <div class="me-auto">
                    <p class="fw-bold mb-1 name">${Name}</p>
                    <p class="fs-sm text-muted mb-0 subtext">Year ${YearGroup} · ${House}</p>
                </div>
                <div class="badge badge-lg badge-rounded-circle bg-success-soft ms-4 points">Points ${student[pointsMode]}</div>
            </div>
        `.trim();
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
    if (await isStudent()) return; // Don't show profiles to students.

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
    // Clear input
    document.querySelector('#inputField').value = '';

    // Reset existing values
    document.querySelector('#studentsAccordionList').innerHTML = `
        <div class="accordion-item hidden" id="studentAccordionItem1"></div>
        <div class="accordion-item hidden" id="studentAccordionItem2"></div>
        <div class="accordion-item hidden" id="studentAccordionItem3"></div>
        <div class="accordion-item hidden" id="studentAccordionItem4"></div>
        <div class="accordion-item hidden" id="studentAccordionItem5"></div>
    `.trim();

    // Set accordion student item HTML
    for (let i = 1; i <= 5; i++) {
        document.querySelector(`#studentAccordionItem${i}`).innerHTML = `
            <div class="accordion-header" id="heading${i}">
                <div class="accordion-button collapsed" style="cursor: pointer">
                    <div class="accordion-text me-auto" data-bs-toggle="collapse" data-bs-target="#collapse${i}" id="studentName${i}">
                        <div class="list-group-item d-flex align-items-center" style="padding:4px;border:none;">
                            <div class="search-avatar" alt="Avatar"></div>
                            <div>
                                <p class="fw-bold mb-0 name"></p>
                                <p class="fs-sm text-muted mb-0 subtext"></p>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary-soft btn-xs" onclick="loadStudentProfile(this.id)" id="studentProfile${i}">Profile</button>
                </div>
            </div>
            <div id="collapse${i}" class="accordion-collapse collapse" data-bs-parent="#studentsAccordionList">
                <div class="accordion-body">
                    <form class="needs-validation mb-0" id="form${i}" novalidate>
                        <div class="row student-selection" style="margin: 0">
                            <div class="col-sm-4" style="padding:0;">
                                <label for="reasonSelect${i}" class="form-label">Select Reason</label>
                                <select type="button" id="reasonSelect${i}" class="form-select" onchange="showOtherReasonInput(this.id)" required>
                                    <option value="" hidden selected>Select...</option>
                                </select>
                                <div class="invalid-feedback">Please select a reason</div>
                            </div>
                            <div class="col-sm-2 hidden" id="pointsFieldItem${i}">
                                <label for="pointsField${i}" class="form-label">Points</label>
                                <input type="number" id="pointsField${i}" class="form-control" max="15" min="1" value="1" required>
                                <div class="invalid-feedback">Please select a value between 1 and 15</div>
                            </div>
                            <div class="col-sm-4" style="padding:0;"></div>
                        </div>
                        <button class="btn btn-sm btn-secondary-soft mt-3" id="save${i}">Save</button>
                    </form>
                </div>
            </div>
        `.trim();

        // Show points selection dropdown
        if (await isSystemAdministrator() || await isStudentServices()) {
            document.getElementById(`pointsFieldItem${i}`).classList.remove('hidden');
        }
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
        <label for="otherReason${index}" class="form-label">Other</label>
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
    const toastContainer = document.getElementsByClassName('toast-container')[0];

    toastContainer.innerHTML = `
    <div class="toast" data-bs-delay=5000>
        <div class="toast-header">
            <strong class="me-auto">${head}</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body">${body}</div>
    </div>`;

    const toastItem = document.getElementsByClassName('toast')[0];

    new bootstrap.Toast(toastItem, {autohide: true}).show();
}


/**
 * Populates the data for all graphs on the dashboard page
 */
const YEARGROUP_TOTALS = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};
const HOUSE_TOTALS = {MOLLOY: 0, LAURENTIAN: 0, DONOVAN: 0, KILIAN: 0};

async function populateDashboardGraphs() {
    await firebase.database().ref('/Users/').on('value', students => {

        students.forEach(student => {
            if (!student.val()[getYear()]) return;

            YEARGROUP_TOTALS[`Year${student.val().YearGroup}`] += Math.floor(parseInt(student.val()[getYear()]));
            HOUSE_TOTALS[student.val().House] += Math.floor(parseInt(student.val()[getYear()]));
        });

        populateStageChallengeGraph();
        populateYearTotalsGraph();
        populateHouseTotalsGraph();
    });
}


/**
 * Populates the data for the stage challenge graph
 * 
 * @param {Object} yearGroupTotals Calculated totals of each year groups points
 */
function populateStageChallengeGraph() {
    const stageGroups = {4: [7 ,8], 5: [9, 10], 6: [11, 12]};
    const stageDropdown = document.getElementById('stageSelection').value;
    const selectedStage = stageGroups[stageDropdown];
    
    stageChart.data.labels = [`Year ${selectedStage[0]}`, `Year ${selectedStage[1]}`];

    stageChart.data.datasets[0].data[0] = YEARGROUP_TOTALS[`Year${selectedStage[0]}`];
    stageChart.data.datasets[0].data[1] = YEARGROUP_TOTALS[`Year${selectedStage[1]}`];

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
function populateYearTotalsGraph() {
    for (i = 0; i <= 5; i++) {
        yearChart.data.datasets[0].data[i] = YEARGROUP_TOTALS[`Year${i + 7}`];
    }

    yearChart.update();

    document.getElementById('yearTotalsChart').style = 'display: flex !important';
}

/**
 * Populates the data for the house totals graph
 * 
 * @param {Object} houseTotals Calculated totals of each sporting houses points
 */
function populateHouseTotalsGraph() {
    houseChart.data.datasets[0].data[0] = HOUSE_TOTALS['MOLLOY'];
    houseChart.data.datasets[0].data[1] = HOUSE_TOTALS['LAURENTIAN'];
    houseChart.data.datasets[0].data[2] = HOUSE_TOTALS['DONOVAN'];
    houseChart.data.datasets[0].data[3] = HOUSE_TOTALS['KILIAN'];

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
    if (!await isStudent()) {
        firebase.database().ref(`/Logs/Staff/${getUser()}/`).limitToLast(5).on('value', async logs => {
            if (!logs.val()) return; // No logs
            
            let index = 5;

            for (const id in logs.val()) {
                const { Reason, Time, Student } = logs.val()[id];

                let points = logs.val()[id].Points || 0;

                // Determine green stamps
                if (Reason == 'Green Stamps') {
                    const gs_logs = await firebase.database().ref(`/Logs/GreenStamps/${getUser()}/`).orderByChild('Time').equalTo(Time).once('value');

                    for (const id in gs_logs.val()) {
                        const gs_log = gs_logs.val()[id];

                        points += gs_log.Points;
                    }
                }

                document.querySelector(`#recentActivityItem${index}`).innerHTML = `
                    <div class="list-group-item d-flex align-items-center" style="padding:10px;">
                        <div className="col-auto">
                            ${
                                Student.includes('Homeroom')
                                ? '<i class="fe fe-award recent-activity-icon" style="color:limegreen;"></i>'
                                : '<i class="fe fe-star recent-activity-icon"></i>'
                            }
                        </div>
                        <div class="me-auto">
                            <p class="fw-bold mb-1 name">${Student}</p>
                            <p class="fs-sm text-muted mb-0 subtext">${Reason.split(' x')[0]} · ${new Date(Time).toUTCString().split(' ').slice(0, 4).join(' ')}</p>
                        </div>
                        ${points ? `<div class="badge badge-lg badge-rounded-circle bg-success-soft ms-4 points">${points} point${points == 1 ? '' : 's'}</div>` : ''}
                    </div>
                `.trim();

                index--;
            }
        });
    }
}

async function _getRecentStudentLogs() {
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