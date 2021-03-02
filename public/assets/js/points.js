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
 * @param {String} id ID of the save button element
 */
async function savePoints(id) {
    const index = id.substring(id.length - 1);
    const form = document.getElementById(`form${index}`);
    const select = form.querySelectorAll('SELECT')[0];
    const input = form.querySelectorAll('INPUT')[0];
    const pointsSelected = document.getElementById(`pointsSelect${index}`).value

    const name = getElementAttribute(`studentName${index}`, 'name');
    const yearGroup = getElementAttribute(`studentName${index}`, 'yeargroup');
    const studentID = getElementAttribute(`studentName${index}`, 'studentid');

    const points = await getPointMod(yearGroup) * pointsSelected;
    let reason = (select.value == 'Other') ? input.value : select.value;
    const reasonWording = reason
    let pointsWording = "point has"
    if (points != 1) {
        pointsWording = "points have"
        reason += " x" + points
    }

    const logData = {
        Staff: getUser(),
        Student: name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: studentID
    };

    await writeLog(logData, false);
    await updatePoints(points, studentID);

    showToast('Points Successfully Added', `<b>${points}</b> ${pointsWording} been added to <b>${name} (${studentID})</b> in <b>Year ${yearGroup}</b> for <b>${reasonWording}</b>.`);

    document.getElementById('inputField').value = ""; // Clear search field
    loadStudentList(); // Clears the inputs
    loadReasons(); // Loads the reasons back
}


/**
 * Updates the total of a specified students points by a specified amount
 * @param {Number} points Number of point to award the student
 * @param {String} studentID Student number of the student being awarded points
 */
async function updatePoints(points, studentID) {
    await firebase.database().ref(`/Users/${studentID}/`).update({
        Points: firebase.database.ServerValue.increment(points),
        TotalPoints: firebase.database.ServerValue.increment(points),
        [getYear()]: firebase.database.ServerValue.increment(points)
    });
}


/**
 * 
 * @param {String} logData 
 * @param {Boolean} greenStamps 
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