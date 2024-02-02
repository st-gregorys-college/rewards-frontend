//!  ------------------------------------------------------------------------------------------
//!
//!  yearleader.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


// Merit Lists
const unactionedMeritsList = document.getElementById('unactioned-merits-list');
const actionedMeritsList = document.getElementById('actioned-merits-list');
let meritList = new Array();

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
 async function getStudentMerits() {
    const yearGroup = await (await getUserAuthValue('yearco')).toString();
    const years = { Year7: [], Year8: [], Year9: [], Year10: [], Year11: [], Year12: [] };
    const meritStudents = await firebase.database().ref(`/Logs/Merits/${getYear()}/`).once('value');

    meritStudents.forEach(student => {

        student.forEach(merit => {
            const { Name, Year } = merit.val();
            if (!(yearGroup == 'all' || yearGroup == 'true' || yearGroup == Year)) return;

            years['Year' + Year].push({
                ...merit.val(),
                MeritID: merit.key,
                FirstName: Name.split(' ')[0],
                LastName: Name.substring(Name.indexOf(' ') + 1)
            });
        });
    });

    for (i = 7; i <= 12; i++) {
        years['Year' + i].sort(sortArrayByKey('LastName', 'asc'));
        years['Year' + i].forEach(merit => meritList.push(merit));
    }

}


/**
 * Load the merits in to the interface
 */ 
async function loadStudentMerits() {
    await getStudentMerits();

    meritList.forEach(merit => {
        const { Merit:tempMerit, Name, StudentNumber, Year, MeritID, Actioned } = merit;
        const Merit = tempMerit.split(' ')[0].toLowerCase();

        (Actioned ? actionedMeritsList : unactionedMeritsList).innerHTML += `
            <div class="alert alert-${Actioned ? 'success' : 'primary'}" id="${MeritID}" onclick="${Actioned ? `unactionMerit('${MeritID}', '${StudentNumber}')` : `actionMerit('${MeritID}', '${StudentNumber}')`}">
                <span>${Name} (${StudentNumber}) ${`- Year ${Year}`}</span>
                <span class="${Merit}-merit"></span>
            </div>
        `.trim();
    });
}

/**
 * Sort  the awards lists.
 */ 
async function sortAwards() {
    actionedMeritsList.innerHTML = "";
    unactionedMeritsList.innerHTML = "";
    const meritsList = [...meritList];
    const sortingSelection = document.getElementById('sortAwards').value;

    if (sortingSelection === 'Merit') 
    { 
        meritsList.sort(sortArrayByKey('Merit'));
    }

    meritsList.forEach(merit => {
        const { Merit:tempMerit, Name, StudentNumber, Year, MeritID, Actioned } = merit;
        const Merit = tempMerit.split(' ')[0].toLowerCase();

        (Actioned ? actionedMeritsList : unactionedMeritsList).innerHTML += `
            <div class="alert alert-${Actioned ? 'success' : 'primary'}" id="${MeritID}" onclick="${Actioned ? `unactionMerit('${MeritID}', '${StudentNumber}')` : `actionMerit('${MeritID}', '${StudentNumber}')`}">
                <span>${Name} (${StudentNumber}) ${`- Year ${Year}`}</span>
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

    meritDom.setAttribute('onclick', `unactionMerit('${merit_id}', '${student_number}')`);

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

    const meritDom = document.getElementById(merit_id);

    actionedMeritsList.removeChild(meritDom);
    unactionedMeritsList.appendChild(meritDom);

    meritDom.classList.remove('alert-success');
    meritDom.classList.add('alert-primary');

    meritDom.setAttribute('onclick', `actionMerit('${merit_id}', '${student_number}')`);

    firebase.database().ref(`/Logs/Merits/${currentYear}/${student_number}/${merit_id}`).update({
        Actioned: false
    });
}