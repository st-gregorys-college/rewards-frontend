//!  ------------------------------------------------------------------------------------------
//!
//!  greenstamps.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


const POINTS_THRESHOLD = 20;
let HOMEROOM_STUDENTS = null;


/**
 * Loads the homeroom buttons for each year group and homeroom letter
 */
function loadHomeroomList() {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const list = document.getElementById('homeroom-list');

    // Loop through for each year group and each homeroom letter
    for (i = 7; i <= 12; i++) {
        list.innerHTML += `<div id="year${i}-homerooms" class="border"></div>`;
 
        const container = document.getElementById(`year${i}-homerooms`);
 
        // Year group title
        container.innerHTML += `<h6>Year ${i}</h6>`;
 
        // Year group letter
        letters.forEach(letter => {
            const code = `${i}HR${letter}`;
 
            container.innerHTML += `
                <button class="btn btn-primary" onclick="redirect('/greenstamps/${code}/homeroom/')">${code}</button>
            `.trim();
        });
    }
}


/**
 * Get a list of students from the selected homeroom and 
 * display a list of them
 */
async function loadStudentsList() {
    const code = pagePath()
        .replace('greenstamps', '')
        .replace('homeroom', '')
        .toUpperCase();

    document.getElementById('homeroom-title').innerText = `Homeroom ${code}`;

    // Get students list and display
    const { data: students } = await getRequest(`/homerooms/${code}/students/`);
    const list = document.getElementById('students-list');
    
    let index = 0;

    HOMEROOM_STUDENTS = students.sort(sortArrayByKey('LastName', 'asc'));

    // Load the majority of the data in first.
    students.forEach(student => {
        list.innerHTML += `
            <div class="student-item">
                <div class="student-info">
                    <div class="student-name" id="student${index}" studentnumber="${student.StudentNumber}" onclick="loadStudentProfile(this.id)"><strong>${student.LastName + ' ' + student.FirstName}</strong> (${student.StudentNumber})</div>
                    <div class="student-lastreceived"><strong>Last Received: </strong>${student.LastGreenStamp}</div>
                </div>
                <div class="student-points">
                    <button class="btn btn-secondary btn-sm btn-decrease" id="decrease${index}" disabled onclick="decrease(this.id)">-</button>
                    <input type="number" class="points-input" id="input${index}" disabled value="0">
                    <button class="btn btn-primary btn-sm btn-increase" id="increase${index}" onclick="increase(this.id)">+</button>
                </div>
            </div>
        `.trim();

        index++;
    });

    // This needs to run after the structure is there as it is async. Running this in the previous loop will put the HTML out.
    let index2 = 0;

    students.forEach(async student => {
        const greenstamps = await getStudentGreenStamps(student.StudentNumber);

        document.getElementById(`student${index2}`).innerHTML += ` - ${greenstamps} green stamp(s)`;

        index2++;
    });

    list.innerHTML += `
        <button class="btn btn-primary mt-3" onclick="saveGreenStamps()">Save Changes</button>
        <button class="btn btn-secondary mt-3" onclick="redirect('/greenstamps/')">Cancel</button>
    `.trim();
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