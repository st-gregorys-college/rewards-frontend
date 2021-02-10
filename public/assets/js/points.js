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

    const name = getElementAttribute(`studentName${index}`, 'name');
    const yearGroup = getElementAttribute(`studentName${index}`, 'yeargroup');
    const studentID = getElementAttribute(`studentName${index}`, 'studentid');

    const points = await getPointMod(yearGroup) * 1;
    const reason = (select.value == 'Other') ? input.value : select.value;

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
    showToast('Points Successfully Added', `<b>1</b> point has been added to <b>${name} (${studentID})</b> in <b>Year ${yearGroup}</b> for <b>${reason}</b>.`);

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


// TODO: REFACTOR - THIS FUNCTION CAN EVENTUALLY BE REMOVED
async function updateGreenStampPoints(pointsValue, StudentNumber) {
    firebase.database().ref(`/Users/${StudentNumber}`).once('value', async user => {
        var pointMod = await getPointMod(user.val().YearGroup);
        var pointsToGive = parseInt(pointsValue) * pointMod;

        firebase.database().ref(`/Users/${StudentNumber}`).update({
            Points: firebase.database.ServerValue.increment(pointsToGive),
            TotalPoints: firebase.database.ServerValue.increment(pointsToGive),
            [getYear()]: firebase.database.ServerValue.increment(pointsToGive)
        });

    });
}


// TODO: Remove the need to list the green stamp parameter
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