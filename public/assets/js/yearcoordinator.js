//!  ------------------------------------------------------------------------------------------
//!
//!  yearcoordinator.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


// Merit Lists
const unactionedMeritsList = document.getElementById('unactioned-merits-list');
const actionedMeritsList = document.getElementById('actioned-merits-list');

// Data
let currentYear = getYear();

// Add options to year dropdown
const yearDropdown = document.getElementById('year-dropdown');

// yearDropdown.innerHTML += `<option value=""></option>`;


/**
 * Returns a list of merits from the specified year from a specified year group
 * and sorts them into actioned and unactioned arrays
 * 
 * @param {String} currentYear Current calendar year
 * @param {String} yearGroup Year group to query
 * @returns {Object} List of actioned and unactioned merits
 */
 async function getStudentMerits(currentYear, yearGroup) {
    const merits = [];

    const yearStudentsTemp = await getStudents('LastName', 'asc', yearGroup);
    const meritStudents = await firebase.database().ref(`/Logs/Merits/${currentYear}/`).once('value');

    const yearStudents = [];

    yearStudentsTemp.forEach(student => { yearStudents.push(student.StudentNumber) });

    meritStudents.forEach(student => {

        // If yearGroup is not speficied, no filter is applied and all student merits are returned
        if (!yearStudents.includes(student.key) && yearGroup) return;

        student.forEach(merit => {
            merits.push({
                ...merit.val(),
                MeritID: merit.key
            });
        });
    });

    return merits;
}


/**
 * 
 */ 
async function loadStudentMerits() {
    const yearGroup = await (await getUserAuthValue('yearco')).toString();
    const meritsList = await getStudentMerits(currentYear, (yearGroup === 'true') ? null : yearGroup);

    console.log(meritsList)
    meritsList.sort(sortArrayByKey('Name','asc'));

    meritsList.forEach(merit => {
        
        const { Merit:tempMerit, Name, StudentNumber, Year, MeritID, Actioned } = merit;

        const Merit = tempMerit.split(' ')[0].toLowerCase();

        (Actioned ? actionedMeritsList : unactionedMeritsList).innerHTML += `
            <div class="alert alert-${Actioned ? 'success' : 'primary'}" id="${MeritID}" onclick="${Actioned ? `unactionMerit('${MeritID}', '${StudentNumber}')` : `actionMerit('${MeritID}', '${StudentNumber}')`}">
                <span>${Name} (${StudentNumber}) ${(yearGroup === 'all') ? `- Year ${Year}` : ''}</span>
                <span class="${Merit}-merit"></span>
            </div>
        `.trim();
    });
}


/**
 * Actions a specified merit
 *  
 * @param {String} merit_id Merit Id 
 */
function actionMerit(merit_id, student_number) {
    const meritDom = document.getElementById(merit_id);

    unactionedMeritsList.removeChild(meritDom);
    actionedMeritsList.appendChild(meritDom);

    meritDom.classList.remove('alert-primary');
    meritDom.classList.add('alert-success');

    meritDom.setAttribute('onclick', `unactionMerit('${merit_id}')`);

    firebase.database().ref(`/Logs/Merits/${currentYear}/${student_number}/${merit_id}`).update({
        Actioned: true
    });
}


/**
 * Unactions a specified merit
 * 
 * @param {String} merit_id Merit Id 
 */
function unactionMerit(merit_id, student_number) {
    //! Commented out as actioning and then unactioning a merit causes the next refresh of the page to hang.

    // const meritDom = document.getElementById(merit_id);

    // actionedMeritsList.removeChild(meritDom);
    // unactionedMeritsList.appendChild(meritDom);

    // meritDom.classList.remove('alert-success');
    // meritDom.classList.add('alert-primary');

    // meritDom.setAttribute('onclick', `actionMerit('${merit_id}')`);

    // firebase.database().ref(`/Logs/Merits/${currentYear}/${student_number}/${merit_id}`).update({
    //     Actioned: false
    // });
}