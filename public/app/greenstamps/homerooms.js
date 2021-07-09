//!  ------------------------------------------------------------------------------------------
//!
//!  /app/greenstamps/homerooms.js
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
function loadHomeroomList() {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const years = [7, 8, 9, 10, 11, 12];

    years.forEach(year => {
        const item = document.createElement('div');
        item.classList = 'accordion-item p-1';
        item.innerHTML = `
            <h2 class="accordion-header">
                <button class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#collapse${year}">Year ${year}</button>
            </h2>
            <div id="collapse${year}" class="accordion-collapse collapse" data-bs-parent="#homeroomsList">
                <div class="accordion-body"></div>
            </div>
        `;

        letters.forEach(letter => {
            const body = item.querySelector('.accordion-body');

            body.innerHTML += `
                <a href="/homeroom/${year}HR${letter}" class="text-white btn btn-sm btn-primary m-1">${letter}</a>
            `.trim();
        });

        const list = document.querySelector('#homeroomsList');

        list.appendChild(item);
    });
}


/**
 * 
 */
function loadHomeroomData() {
    const title = document.querySelector('#homeroomId');

    title.innerText = `Homeroom ${HOMEROOM_ID}`;
    document.title = `Homeroom - ${HOMEROOM_ID}`;
}


/**
 * 
 */
async function getHomeroomStudents() {
    const students = await (
        await firebase.database().ref('/Users/')
            .orderByChild('HomeRoom')
            .equalTo(HOMEROOM_ID)
            .once('value')
    ).val();

    if (!students) redirect('/homerooms');

    for (studentId in students) {
        const student = students[studentId];
        const { Name } = student;

        // Get last green stamp
        const _lastGreenStamp = await (
            await firebase.database().ref(`/Logs/Students/${studentId}`)
                .orderByChild('Reason')
                .equalTo('Green Stamp')
                .limitToLast(1)
                .once('value')
        ).val();

        const epochTime = _lastGreenStamp
            ? _lastGreenStamp[Object.keys(_lastGreenStamp)[0]].Time
            : null;

        const lastGreenStamp = _lastGreenStamp
            ? moment(epochTime).format('ddd MMM - hh:mm A')
            : 'N/A';

        const { GreenStamps } = getStudentPointBreakdown(student);

        STUDENT_LIST.push({
            FirstName: Name.split(' ')[0],
            LastName: Name.substring(Name.indexOf(' ') + 1),
            LastGreenStamp: lastGreenStamp,
            LastGreenStampEpoch: epochTime,
            GreenStamps: GreenStamps,
            ...student
        });
    }

    STUDENT_LIST.sort(sortArrayByKey('LastName'));

    return STUDENT_LIST;
}


/**
 * Get a list of students from the selected homeroom and 
 * display a list of them
 */
async function displayHomeroomStudents() {
    const homeroomList = document.querySelector('#homeroomStudentsList');
    const students = await getHomeroomStudents();

    let homeroomLastUpdated = 0;

    students.forEach(student => {
        const { Name, StudentNumber, LastGreenStamp, LastGreenStampEpoch, GreenStamps } = student;

        const item = document.createElement('div');
        item.classList = 'list-group-item d-flex align-items-center';
        item.innerHTML = `
            <div class="col-auto" style="cursor: pointer;" studentid=${StudentNumber} onclick="loadStudentProfile(this)">
                <p class="fw-bold mb-1 name">${Name}</p>
                <p class="fs-sm text-muted mb-0">${StudentNumber} · ${LastGreenStamp}</p>
            </div>
            <div class="badge badge-lg badge-rounded-circle bg-success-soft ms-6 me-auto">Green Stamps: ${GreenStamps || 0}</div>
            <div class="col-auto">
                <div class="d-flex align-items-center">
                    <button class="btn btn-sm btn-primary col-auto btn-decrease" disabled>-</button>
                    <input class="form-control form-control-sm me-auto text-center" disabled value="0"/>
                    <button class="btn btn-sm btn-primary col-auto btn-increase">+</button>
                </div>
            </div>
        `;

        const pointsInput = item.querySelector('input');
        const decreaseBtn = item.querySelector('.btn-decrease');
        const increaseBtn = item.querySelector('.btn-increase');

        decreaseBtn.onclick = () => {
            if (pointsInput.value == 1) {
                decreaseBtn.setAttribute('disabled', '');
            } else {
                increaseBtn.removeAttribute('disabled');
            }

            pointsInput.value--;
        }

        increaseBtn.onclick = () => {
            if (pointsInput.value == GREENSTAMPS_POINT_THRESHOLD - 1) {
                increaseBtn.setAttribute('disabled', '');
            } else {
                decreaseBtn.removeAttribute('disabled');
            }

            pointsInput.value++;
        }

        homeroomList.appendChild(item);

        // Last updated
        if (LastGreenStampEpoch > homeroomLastUpdated) homeroomLastUpdated = LastGreenStampEpoch;
    });

    // Homeroom last updated timestamp
    const lastUpdated = document.querySelector('#homeroomLastUpdated');

    lastUpdated.innerText = `Last Updated: ${moment(homeroomLastUpdated).format('ddd MMM - hh:mm A')}`;
}


/**
 * 
 */
async function saveGreenStamps() {
    const { YearGroup } = STUDENT_LIST[0];
    const pointMod = await getPointMod(YearGroup);
    const time = getTime();

    let overallPoints = 0;

    const pointInputs = document.querySelectorAll('input');

    toggleButtonLoading('saveButton');
    disableInput('cancelButton');

    for (index in STUDENT_LIST) {
        const { StudentNumber, Name } = STUDENT_LIST[index];
        const pointInput = pointInputs[index];
    
        if (pointInput.value == 0) continue;

        const points = pointInput.value * pointMod;
        overallPoints += points;

        await updatePoints({
            Points: points,
            StudentNumber: StudentNumber,
            Type: 'GreenStamp'
        });
        
        await createGreenStampsLog({
            Staff: getUser(),
            Student: Name,
            Points: points,
            Time: time,
            StudentNumber: StudentNumber
        });
    }

    if (overallPoints === 0) {
        showToast('No Points', 'You have not awarded any points to students');

        toggleButtonLoading('saveButton');
        enableInput('cancelButton');

        return;
    }

    // Write log for staff member
    await firebase.database().ref(`/Logs/Staff/${getUser()}/`).push({
        Reason: 'Green Stamps',
        Time: time,
        Student: `Homeroom - ${HOMEROOM_ID}`,
    });

    await createAuditLog(`Awarded Green Stamps for ${HOMEROOM_ID}`, 'success');

    redirect('/');
}