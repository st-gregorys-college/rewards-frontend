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
 * 
 */
function generateTopTenCurrent() {
    const allStudents = STUDENT_LIST.filter(
        student => student[getYear()]
    )
        
    allStudents.sort((a, b) => {
        return a[getYear()] - b[getYear()];
    });

    allStudents.reverse();

    TOP_TEN.current.all = allStudents.splice(0, 10);
    
    for (i = 7; i <= 12; i++) {
        const students = allStudents.filter(
            student => student.YearGroup == i
        );

        students.sort((a, b) => {
            return a[getYear()] - b[getYear()];
        });

        students.reverse();

        TOP_TEN.current[`year${i}`] = students.splice(0, 10);
    }
}


/**
 * 
 */
function generateTopTenTotals() {
    const allStudents = STUDENT_LIST.slice(0);

    allStudents.sort((a, b) => {
        return a.TotalPoints - b.TotalPoints;
    });

    allStudents.reverse();

    TOP_TEN.total.all = allStudents.splice(0, 10);

    for (i = 7; i <= 12; i++) {
        const students = allStudents.filter(
            student => student.YearGroup == i
        );

        students.sort((a, b) => {
            return a.TotalPoints - b.TotalPoints;
        });

        students.reverse();

        TOP_TEN.total[`year${i}`] = students.splice(0, 10);
    }
}


/**
 * 
 * @param {*} yearGroup 
 */
function displayTopTen(yearGroup) {
    const students = TOP_TEN[TOP_TEN_MODE][yearGroup || TOP_TEN_YEAR];
    const list = document.querySelector('.toptenlist');
    const items = list.querySelectorAll('.list-group-item');

    let index = 0;

    Array.prototype.slice.call(items).forEach(item => {
        const name = item.querySelector('.name');
        const subtext = item.querySelector('.subtext');
        const points = item.querySelector('.points');

        const { Name, YearGroup, TotalPoints, House } = students[index];

        name.innerText = Name;
        subtext.innerText = `Year ${YearGroup} · ${House[0].toUpperCase()}${House.substring(1)}`;
        points.innerText = `Points ${TOP_TEN_MODE === 'current' ? students[index][getYear()] : TotalPoints}`;

        index++;
    });

    // Set the new topten yeargroup
    TOP_TEN_YEAR = yearGroup ? yearGroup : TOP_TEN_YEAR;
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
async function loadStudentSearchAccordion() {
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
 * Populates the data for the stage challenge graph
 * 
 * @param {Object} yearGroupTotals Calculated totals of each year groups points
 */
function populateStageChallengeGraph(stage) {
    stage = stage || YEAR_TO_STAGE_GROUPS[USER_PROFILE ? USER_PROFILE.YearGroup || 7 : 7];

    const year1 = STAGE_TO_YEAR_GROUPS[stage][0];
    const year2 = STAGE_TO_YEAR_GROUPS[stage][1];

    stageChart.data.labels = [`Year ${year1}`, `Year ${year2}`];

    stageChart.data.datasets[0].data[0] = YEARGROUP_TOTALS[`year${year1}`];
    stageChart.data.datasets[0].data[1] = YEARGROUP_TOTALS[`year${year2}`];

    // Change the colours of the bar depending on which year group has the most points
    // The year group with the most points will have a maroon bar
    if (year1 < year2) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(123, 180, 223, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(136, 0, 36)','rgba(123, 180, 223)'];

    } else if (year1 > year2) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(123, 180, 223)','rgba(136, 0, 36)'];

    } else {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = 'rgba(136, 0, 36)';
    }

    // Update dropdown text
    stagesDropdown.innerText = `Stage ${stage}`;

    stageChart.update();
}


/**
 * Populates the data for the year totals graph   
 */
function populateYearTotalsGraph() {
    let i = 0;

    for (yearGroup in YEARGROUP_TOTALS) {
        yearGroupTotalsChart.data.datasets[0].data[i] = YEARGROUP_TOTALS[yearGroup];

        i++;
    }

    yearGroupTotalsChart.update();
}


/**
 * Populates the data for the house totals graph
 */
function populateHouseTotalsGraph() {
    houseChart.data.datasets[0].data[0] = HOUSE_TOTALS.molloy;
    houseChart.data.datasets[0].data[1] = HOUSE_TOTALS.laurentian;
    houseChart.data.datasets[0].data[2] = HOUSE_TOTALS.donovan;
    houseChart.data.datasets[0].data[3] = HOUSE_TOTALS.kilian;

    houseChart.update();
}


/**
 * 
 */
async function populatePointsBreakdownChart() {
    const totals = await getStudentTotaledPoints(getUser());

    // Update chart values
    pointsBreakdownChart.data.datasets[0].data[0] = totals.GreenStamps;
    pointsBreakdownChart.data.datasets[0].data[1] = totals.PositiveMerits;
    pointsBreakdownChart.data.datasets[0].data[2] = totals.RewardPoints;

    pointsBreakdownChart.update();
}