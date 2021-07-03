//!  ------------------------------------------------------------------------------------------
//!
//!  greenstamps.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


const HOMEROOM_ID = pagePath().replace('greenstamps', '').replace('homeroom', '').toUpperCase();


/**
 * 
 */
function loadHomeroomData() {
    const title = document.querySelector('#homeroomId');

    title.innerText = `Homeroom ${HOMEROOM_ID}`;
}


/**
 * 
 */
async function getHomeroomStudents() {
    const students = await (await firebase.database().ref('/Users/')
        .orderByChild('HomeRoom')
        .equalTo(HOMEROOM_ID)
        .once('value')
    ).val();

    const homeroomStudents = [];

    for (student in students) {
        const { StudentNumber, Name } = students[student];

        // Get last green stamp
        const _lastGreenStamp = await (
            await firebase.database().ref(`/Logs/Students/${StudentNumber}`)
                .orderByChild('Reason')
                .equalTo('Green Stamp')
                .limitToLast(1)
                .once('value')
        ).val();

        const lastGreenStamp = _lastGreenStamp
            ? moment(Object.keys(_lastGreenStamp)[0].Time).format('ddd MMM - hh:mm A')
            : 'N/A';

        homeroomStudents.push({
            FirstName: Name.split(' ')[0],
            LastName: Name.substring(Name.indexOf(' ') + 1),
            LastGreenStamp: lastGreenStamp,
            ...students[student]
        });
    }

    homeroomStudents.sort(sortArrayByKey('LastName'));

    return homeroomStudents;
}


/**
 * Get a list of students from the selected homeroom and 
 * display a list of them
 */
async function displayHomeroomStudents() {
    const students = await getHomeroomStudents();

    for (student in students) {
        const profile = students[student];

        console.log(profile);
    }
}


 async function loadStudentsList() {
    const code = pagePath().replace('greenstamps', '').replace('homeroom', '').toUpperCase();

    // Set title
    document.getElementById('homeroom-title').innerText = `Homeroom ${code}`;

    // Get students list and display
    const students = await getHomeroomStudents(code);
    const list = document.getElementById('students-list');

    HOMEROOM_STUDENTS = students;

    for (i = 0; i < students.length; i++) {
        const { StudentNumber, FirstName, LastName, LastGreenStamp, NumberOfGreenStamps } = students[i];

        list.innerHTML += `
            <div class="student-item">
                <div class="student-info">
                    <div class="student-name" id="student${i}" studentnumber="${StudentNumber}" onclick="loadStudentProfile(this.id)"><strong>${FirstName} ${LastName}</strong> (${StudentNumber}) - ${NumberOfGreenStamps} green stamp(s)</div>
                    <div class="student-lastreceived"><strong>Last Received: </strong>${LastGreenStamp}</div>
                </div>
                <div class="student-points">
                    <button class="btn btn-secondary btn-sm btn-decrease" id="decrease${i}" disabled onclick="decrease(this.id)">-</button>
                    <input type="number" class="points-input" id="input${i}" disabled value="0">
                    <button class="btn btn-primary btn-sm btn-increase" id="increase${i}" onclick="increase(this.id)">+</button>
                </div>
            </div>
        `.trim();
    }

    list.innerHTML += `
        <button class="btn btn-primary mt-3" onclick="saveGreenStamps()">Save Changes</button>
        <button class="btn btn-secondary mt-3" onclick="redirect('/homerooms/')">Cancel</button>
    `.trim();
}


/**
 * 
 * @param {String} HomeroomID Homeroom ID
 * @returns Students from specified homeroom
 */
async function getHomeroomStudentsTest(HomeroomID) {
    const students = await (
        await firebase.database().ref('/Users/').orderByChild('HomeRoom').equalTo(HomeroomID).once('value')
    ).val();

    const numberOfStudents = Object.keys(students).length;
    const homeroomStudents = [];

    let index = 0;

    for (student in students) {
        const { StudentNumber, TotalPoints, Name } = students[student];

        // Get last greenstamps award date
        const _lastGreenStamp = await (
            await firebase.database().ref(`/Logs/Students/${StudentNumber}`).orderByChild('Reason').equalTo('Green Stamp').limitToLast(1).once('value')
        ).val();

        const numberOfGreenstamps = await getStudentGreenStamps(StudentNumber);
        const lastGreenStamp = _lastGreenStamp ? new Date(_lastGreenStamp[Object.keys(_lastGreenStamp)[0]].Time).toString().substring(0, 10) : 'N/A';
        const currentYear = new Date().getFullYear().toString();

        homeroomStudents.push({
            FirstName: Name.split(' ')[0],
            LastName: Name.substring(Name.indexOf(' ') + 1),
            StudentNumber: StudentNumber,
            TotalPoints: TotalPoints || 0,
            YearPoints: students[student][currentYear] || 0,
            LastGreenStamp: lastGreenStamp,
            NumberOfGreenStamps: numberOfGreenstamps
        });

        // Show percent complete on loading page
        const percentComplete = calculatePercentage(numberOfStudents, index);

        document.querySelector('.loading-message-indicator').innerText = `${percentComplete}% loaded`;

        index++;
    }

    // Sort by last name
    homeroomStudents.sort(sortArrayByKey('LastName'));

    return homeroomStudents;
}


/**
 * Decrease points for a given input
 * 
 * @param {String} id Id of the element to decrease points
 */
function decrease(id) {
    const index = id.replace('decrease', '');
    const input = document.getElementById('input' + index);
    const decreaseButton = document.getElementById(id);

    if (input.value >= 1) {
        decreaseButton.removeAttribute('disabled');
        return input.value--;
    } else {
        decreaseButton.setAttribute('disabled', '');
    }
}


/**
 * Increase points for a given input
 * 
 * @param {String} id Id of the element to increase points
 */
function increase(id) {
    const index = id.replace('increase', '');
    const input = document.getElementById('input' + index);
    const decreaseButton = document.getElementById('decrease' + index);
    const increaseButton = document.getElementById(id);

    if (input.value < POINTS_THRESHOLD) {
        decreaseButton.removeAttribute('disabled');
        return input.value++;
    } else {
        increaseButton.setAttribute('disabled', '');
    }
}


/**
 * Save greenstamps for all students
 */
async function saveGreenStamps() {
    const code = pagePath()
        .replace('greenstamps', '')
        .replace('homeroom', '');
    const yeargroup = code.split('HR')[0];
    const pointMod = await getPointMod(yeargroup);
    const time = getTime();

    let index = 0;
    let overallPoints = 0;

    // Update points and write student logs
    HOMEROOM_STUDENTS.forEach(async student => {
        const input = document.getElementById('input' + index);

        if (input.value == 0) return index++;

        const points = input.value * pointMod;
        overallPoints += points;

        updatePoints(points, student.StudentNumber);

        const logData = {
            Staff: getUser(),
            Student: student.FirstName + student.LastName,
            Points: points,
            Time: time,
            Reason: 'Green Stamp',
            StudentNumber: student.StudentNumber
        };

        index++;

        await writeLog(logData, true);
    });

    if (overallPoints === 0) return showToast('No Points', 'You have not awarded any points to students.');

    // Write log for staff member
    await firebase.database().ref(`/Logs/Staff/${getUser()}/`).push({
        Reason: 'Green Stamps',
        Time: time,
        Points: 'N/A',
        Student: `Homeroom - ${code}`,
        StudentNumber: 'N/A',
    });

    await createAuditLog(`Awarded Green Stamps for homeroom ${code}`, 'success');

    // Changes have been saved, show toast
    redirect('/');
}