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
    const pointsField = form.querySelector(`#pointsField${index}`);

    const studentId = document.querySelector(`#studentProfile${index}`).getAttribute('studentid');
    const { Name, YearGroup } = STUDENT_LIST.filter(s => s.StudentNumber == studentId)[0];

    const points = await getPointMod(YearGroup) * pointsField.value;
    const reason = select.value === 'Other' ? input.value : select.value;

    writeLog({
        Staff: getUser(),
        Student: Name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: studentId
    }, false);

    updatePoints(points, studentId);

    showToast(
        'Points Successfully Added',
        `<b>${points}</b> ${(points === 1) ? 'point has' : 'points have'} been added to <b>${Name} (${studentId})</b> in <b>Year ${YearGroup}</b> for <b>${reason}</b>.`
    );

    document.getElementById('searchInput').value = "";
    clearSearchAccordion();
}


/**
 * Updates the total of a specified students points by a specified amount
 * 
 * @param {Number} points Number of point to award the student
 * @param {String} studentID Student number of the student being awarded points
 */
async function updatePoints(points, studentId) {
    await firebase.database().ref(`/Users/${studentId}/`).update({
        YearPoints: {
            [getYear()]: firebase.database.ServerValue.increment(points)
        },
        Breakdown: {
            [getYear()]: {
                RewardPoints: firebase.database.ServerValue.increment(points)
            }
        },
        Points: firebase.database.ServerValue.increment(points),
        TotalPoints: firebase.database.ServerValue.increment(points),
    });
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