//!  ------------------------------------------------------------------------------------------
//!
//!  parse.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


async function checkQR() {
    const studentNumber = pageQuery().value;

    if (pageQuery().key !== 'qr' || !studentNumber) return; // Page query is incorrect
    if (await isStudent()) return redirect('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    const user = await (await firebase.database().ref(`Users/Students/${studentNumber}/`).once('value')).val();

    if (!user) return;

    const points = 1 * await getPointMod(user.YearGroup);
    const reason = (await isStudentServices() && user.YearGroup == 8 ? 'Office Boy' : 'QR')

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

    writeAuditLog(`QR code scanned for ${user.Name} (${studentNumber})`, getUser());
    writeToModal(modal);
    updatePoints(points, studentNumber, true);
    return writeLog(log, false);
}

async function getPointMod(yearGroup) {
    let pointMod = [];

    // If no year group is specified, return the values of all year groups
    if (!yearGroup) {
        const pointModifiers = await (await firebase.database().ref('Items/PointModifiers/').once('value')).val();

        // Only year 7 - 12
        for (i = 7; i <= 12; i++) {
            pointMod[i] = parseInt(pointModifiers['Year' + i]);
        }

        return pointMod;
    } else {
        return await (await firebase.database().ref(`Items/PointModifiers/Year${yearGroup}`).once('value')).val();
    }
}