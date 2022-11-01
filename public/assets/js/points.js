//!  ------------------------------------------------------------------------------------------
//!
//!  points.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * Adds a point to a student from the search bar
 * 
 * @param {String} id ID of the save button element
 */
async function savePoints(id) {
    const index = id.substring(id.length - 1);
    const form = document.getElementById(`form${index}`);
    const select = form.querySelectorAll('SELECT')[0];
    const input = form.querySelectorAll('INPUT')[1];
    const pointsField = form.querySelectorAll(`#pointsField${index}`)[0];

    const name = getElementAttribute(`studentName${index}`, 'name');
    const yearGroup = getElementAttribute(`studentName${index}`, 'yeargroup');
    const studentID = getElementAttribute(`studentName${index}`, 'studentid');

    const points = await getPointMod(yearGroup) * pointsField.value;

    let reasonWording = select.value === 'Other' ? input.value : select.value;
    let pointsWording = 'point has';

    if (points !== 1) {
        pointsWording = 'points have';
        reasonWording += ' x' + points;
    }

    const logData = {
        Staff: getUser(),
        Student: name,
        Points: points,
        Time: getTime(),
        Reason: reasonWording,
        StudentNumber: studentID
    };

    await writeLog(logData, false);
    await updatePoints(points, studentID, 'reward');

    showToast('Points Successfully Added', `<b>${points}</b> ${pointsWording} been added to <b>${name} (${studentID})</b> in <b>Year ${yearGroup}</b> for <b>${reasonWording}</b>.`);

    document.getElementById('inputField').value = ""; // Clear search field
    loadStudentList(); // Clears the inputs
    loadReasons(); // Loads the reasons back
}


/**
 * Updates the total of a specified students points by a specified amount
 * 
 * @param {Number} points Number of point to award the student
 * @param {String} studentID Student number of the student being awarded points
 * @param {String} typeOfPoint Type of point. Data can be positiveMerit, greenStamp, or reward.
 */
async function updatePoints(points, studentID, typeOfPoint) {
    const currentYear = new Date().getFullYear().toString();
    let currentYearGreenstamps = currentYear + 'GreenStamps';
    let currentYearRewards = currentYear + 'Rewards';
    let currentYearPositiveMerits = currentYear + 'PositiveMerits';

    if (typeOfPoint == 'greenStamp') {
        await firebase.database().ref(`/Users/${studentID}/`).update({
            [currentYearGreenstamps]: firebase.database.ServerValue.increment(points),
            TotalGreenStamps: firebase.database.ServerValue.increment(points),
            Points: firebase.database.ServerValue.increment(points),
            TotalPoints: firebase.database.ServerValue.increment(points),
            [currentYear]: firebase.database.ServerValue.increment(points),
            lastGreenStamp: new Date().toString().substring(0,24)
        });
    }
    if (typeOfPoint == 'reward') {
        await firebase.database().ref(`/Users/${studentID}/`).update({
            [currentYearRewards]: firebase.database.ServerValue.increment(points),
            TotalRewards: firebase.database.ServerValue.increment(points),
            Points: firebase.database.ServerValue.increment(points),
            TotalPoints: firebase.database.ServerValue.increment(points),
            [currentYear]: firebase.database.ServerValue.increment(points)
        });
    }
    if (typeOfPoint == 'positiveMerit') {
        await firebase.database().ref(`/Users/${studentID}/`).update({
            [currentYearPositiveMerits]: firebase.database.ServerValue.increment(points),
            TotalPositiveMerits: firebase.database.ServerValue.increment(points),
            Points: firebase.database.ServerValue.increment(points),
            TotalPoints: firebase.database.ServerValue.increment(points),
            [currentYear]: firebase.database.ServerValue.increment(points)
        });
    }
}


/**
 * Create logs in all necessary locations when a student receives a point
 * 
 * @param {String} logData The data required for each log object
 * @param {Boolean} greenStamps Were the points from greenstamps
 */
async function writeLog(logData, greenStamps) {
    if (greenStamps == false) {
        await firebase.database().ref(`Logs/Students/${logData.StudentNumber}`).push({
            Reason: logData.Reason,
            Time: logData.Time,
            Points: logData.Points,
            Staff: logData.Staff
        });
    
        await firebase.database().ref(`Logs/Staff/${getUser()}`).push({
            Reason: logData.Reason,
            Time: logData.Time,
            Points: logData.Points,
            Student: logData.Student,
            StudentNumber: logData.StudentNumber,
        });
    } else {
        await firebase.database().ref(`Logs/Students/${logData.StudentNumber}`).push({
            Reason: logData.Reason,
            Time: logData.Time,
            Points: logData.Points,
            Staff: logData.Staff
        });

        await firebase.database().ref(`Logs/GreenStamps/${getUser()}`).push({
            Reason: logData.Reason,
            Time: logData.Time,
            Points: logData.Points,
            Student: logData.Student,
            StudentNumber: logData.StudentNumber,
        });
    }
}