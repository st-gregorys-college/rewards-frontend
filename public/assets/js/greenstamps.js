//!  ------------------------------------------------------------------------------------------
//!
//!  greenstamps.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


const POINTS_THRESHOLD = 30;
let HOMEROOM_STUDENTS = null;
let LAST_UPDATED = new Date(0);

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
 * 
 * @param {String} HomeroomID Homeroom ID
 * @returns Students from specified homeroom
 */
async function getHomeroomStudents(HomeroomID) {
    const students = await (
        await firebase.database().ref('/Users/').orderByChild('HomeRoom').equalTo(HomeroomID).once('value')
    ).val();

    const numberOfStudents = Object.keys(students).length;
    const homeroomStudents = [];
    const currentYear = new Date().getFullYear().toString();
    const currentYearGreenstamps = 'GreenStamps' + currentYear

    let index = 0;

    for (student in students) {
        const { StudentNumber, TotalPoints, Name, LastGreenStamp } = students[student];

        const LastGreenStampAsDate = new Date(LastGreenStamp)

        // Get greenstamps for the current year
        // It would be good if we could get this from the student profile above but the name (GreenStamps2022) has the year in it so it needs a variable.
        const numberOfGreenstamps = await (
            await firebase.database().ref(`/Users/${StudentNumber}/${currentYearGreenstamps}`).once('value')
        ).val();

        if (LastGreenStampAsDate > LAST_UPDATED) LAST_UPDATED = LastGreenStampAsDate;

        homeroomStudents.push({
            FirstName: Name.split(' ')[0],
            LastName: Name.substring(Name.indexOf(' ') + 1),
            StudentNumber: StudentNumber,
            TotalPoints: TotalPoints || 0,
            YearPoints: students[student][currentYear] || 0,
            LastGreenStamp: LastGreenStampAsDate.toString().substring(0,24),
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
 * Get a list of students from the selected homeroom and 
 * display a list of them
 */
async function loadStudentsList() {
    const code = pagePath().replace('greenstamps', '').replace('homeroom', '').toUpperCase();
    const currentYear = new Date().getFullYear().toString();

    // Get students list and display
    const students = await getHomeroomStudents(code);
    const list = document.getElementById('students-list');

    // Set title
    document.getElementById('homeroom-title').innerText = `Homeroom ${code} - Last Updated: ${LAST_UPDATED.toString().substring(0,10)}`;

    HOMEROOM_STUDENTS = students;

    for (i = 0; i < students.length; i++) {
        const { StudentNumber, FirstName, LastName, LastGreenStamp, NumberOfGreenStamps } = students[i];

        let GreenStamps = NumberOfGreenStamps || 0
        var LastGreenStampDate = LastGreenStamp
        if (LastGreenStampDate == null) LastGreenStampDate = "Never"

        list.innerHTML += `
            <div class="student-item">
                <div class="student-info">
                    <div class="student-name" id="student${i}" studentnumber="${StudentNumber}" onclick="loadStudentProfile(this.id)"><strong>${FirstName} ${LastName}</strong> (${StudentNumber}) - ${GreenStamps} green stamp(s)</div>
                    <div class="student-lastreceived"><strong>Last Received: </strong>${LastGreenStampDate}</div>
                </div>
                <div class="student-points">
                    <button class="btn btn-secondary btn-sm btn-decrease" id="decrease${i}" disabled onclick="decrease(this.id)">-</button>
                    <input type="number" class="points-input" id="input${i}" disabled value="">
                    <button class="btn btn-primary btn-sm btn-increase" id="increase${i}" onclick="increase(this.id)">+</button>
                </div>
            </div>
        `.trim();
    }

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
    const increaseButton = document.getElementById('increase' + index);

    if (input.value == 0) {
        increaseButton.removeAttribute('disabled');
        return input.value = "";
    } else if (input.value >= 1) {
        increaseButton.removeAttribute('disabled');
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

    
    if (input.value == "") {
        decreaseButton.removeAttribute('disabled');
        return input.value = 0;
    } else if (input.value < POINTS_THRESHOLD) {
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

        // Only do nothing if they have not touched the - or + buttons. If they have, we want to record it, even if it is 0.
        //if (input.value == null) return index++;

        // If 0, write to lastGreenStamp only.
        if (input.value == 0) {
            await firebase.database().ref(`/Users/${student.StudentNumber}/`).update({
                LastGreenStamp: time
            });
            return index++;
        }
        
        
        const points = input.value * pointMod;
        overallPoints += points;
        console.log("Made it." + overallPoints)

        updatePoints(points, student.StudentNumber, 'greenStamp');

        const logData = {
            Staff: getUser(),
            Student: student.FirstName + " " + student.LastName,
            Points: points,
            Time: time,
            Reason: 'Green Stamp',
            StudentNumber: student.StudentNumber
        };

        index++;

        await writeLog(logData, true);
    });

    if (overallPoints === 0) return showToast('No Changes to Save', 'You have not awarded any points to students.');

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
    //redirect('/');
}