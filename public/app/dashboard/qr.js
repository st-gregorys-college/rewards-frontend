//!  ----------------------------------------------------------------------------------------------
//!
//!  qr.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


/**
 * Awards a point to specified student when user visits the QR code url
 */
async function checkQR() {
    const StudentNumber = pageQuery('qr');

    if (!StudentNumber) return removeParameters(); // qr parameter

    const student = STUDENT_LIST.filter(
        student => student.StudentNumber == StudentNumber
    );

    if (!student.length) return removeParameters(); // Student doesn't exist

    const { YearGroup, Name } = student[0];

    const pointMod = await getPointMod(YearGroup);
    const points = 1 * pointMod;
    
    const reason = await isStudentServices() && YearGroup == 8
        ? 'Office Boy'
        : 'QR';

    showToast(
        'Point Awarded',
        `<b>${points}</b> ${points == 1 ? 'point' : 'points'} been added to <b>${Name} (${StudentNumber})</b> in <b>Year ${YearGroup}</b>.`
    );

    await updatePoints({
        Points: points,
        StudentNumber: StudentNumber,
        Type: 'RewardPoints'
    });

    await createRewardPointsLog({
        Staff: getUser(),
        Student: Name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: StudentNumber
    });

    removeParameters();
}


/**
 * This removes the qr paramter from the url without saving a history item
 * this means even if the user goes back, the qr parameter will not be present
 */
function removeParameters() {
    window.history.replaceState({}, document.title, '/');
}