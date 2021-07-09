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

    const form = document.querySelector(`#form${index}`);
    const select = form.querySelectorAll('SELECT')[0];
    const input = form.querySelectorAll('INPUT')[1];
    const pointsField = form.querySelector(`#pointsField${index}`);

    const StudentNumber = document.querySelector(`#studentProfile${index}`).getAttribute('studentid');
    const { Name, YearGroup } = STUDENT_LIST.filter(s => s.StudentNumber == StudentNumber)[0];

    const points = await getPointMod(YearGroup) * pointsField.value;
    const reason = select.value === 'Other' ? input.value : select.value;

    createRewardPointsLog({
        Staff: getUser(),
        Student: Name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: StudentNumber
    });

    updatePoints({
        Points: points,
        StudentNumber: StudentNumber,
        Type: 'RewardPoints'
    });

    showToast(
        'Points Successfully Added',
        `<b>${points}</b> ${(points === 1) ? 'point has' : 'points have'} been added to <b>${Name} (${StudentNumber})</b> in <b>Year ${YearGroup}</b> for <b>${reason}</b>.`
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
async function updatePoints(data) {
    const { Points, StudentNumber, Type } = data;

    await firebase.database().ref(`/Users/${StudentNumber}/`).update({
        YearPoints: {
            [getYear()]: firebase.database.ServerValue.increment(Points)
        },
        Breakdown: {
            [getYear()]: {
                [Type]: firebase.database.ServerValue.increment(Points)
            }
        },
        Points: firebase.database.ServerValue.increment(Points),
        TotalPoints: firebase.database.ServerValue.increment(Points),
    });
}


/**
 * Create logs in all necessary locations when a student receives a point
 * 
 * @param {Object} data The data required for each log object
 */
async function createRewardPointsLog(data) {
    const { Reason, Time, Points, Staff, Student, StudentNumber } = data;

    await firebase.database().ref(`/Logs/Students/${StudentNumber}/`).push({
        Reason: Reason,
        Time: Time,
        Points: Points,
        Staff: Staff
    });

    await firebase.database().ref(`/Logs/Staff/${getUser()}/`).push({
        Reason: Reason,
        Time: Time,
        Points: Points,
        Student: Student,
        StudentNumber: StudentNumber,
    });
}

/**
 * 
 * @param {Object} data 
 */
async function createGreenStampsLog(data) {
    const { Time, Points, Staff, Student, StudentNumber } = data;

    await firebase.database().ref(`/Logs/Students/${StudentNumber}/`).push({
        Reason: 'Green Stamp',
        Time: Time,
        Points: Points,
        Staff: Staff
    });

    await firebase.database().ref(`/Logs/GreenStamps/${getUser()}/`).push({
        Reason: 'Green Stamp',
        Time: Time,
        Points: Points,
        Student: Student,
        StudentNumber: StudentNumber,
    });
}