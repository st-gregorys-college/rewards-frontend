//!  ----------------------------------------------------------------------------------------------
//!
//!  parse.js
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
    const studentNumber = pageQuery().value;

    if (pageQuery().key !== 'qr' || !studentNumber) return; // Page query is incorrect
    if (await isStudent()) return redirect('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    const user = await (
        await firebase.database().ref(`/Users/${studentNumber}/`).once('value')
    ).val();

    if (!user) return; // User does not exist

    const points = 1 * await getPointMod(user.YearGroup);
    const reason = await isStudentServices() && user.YearGroup == 8 ? 'Office Boy' : 'QR'

    const modal = {
        StudentNumber: studentNumber,
        Points: points,
        YearGroup: user.YearGroup,
        Student: user.Name
    };

    const log = {
        Staff: getUserName(),
        Student: user.Name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: studentNumber
    };

    // TODO: THESE FUNCTIONS WILL BE CHANGED
    await writeAuditLog(`QR code scanned for ${user.Name} (${studentNumber})`, getUser());
    writeToModal(modal);
    updatePoints(points, studentNumber, true);
    writeLog(log, false);

    return; // Should stop double ups
}