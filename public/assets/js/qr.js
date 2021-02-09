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
    // TODO: CHANGE THIS BACK ONCE STUDENTS GET THEIR NEW ID CARDS
    // const studentID = pageQuery().value;
    // if (pageQuery().key !== 'qr' || !studentID) return; // Page query is incorrect
    
    const studentID = window.location.href.split('?=')[1];

    if (!studentID) return; // Page query is incorrect
    
    if (await isStudent()) return redirect('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    const user = await (
        await firebase.database().ref(`/Users/${studentID}/`).once('value')
    ).val();

    if (!user) return; // User does not exist

    const points = 1 * await getPointMod(user.YearGroup);
    const wording = (points == '1') ? 'point' : 'points'
    const reason = await isStudentServices() && user.YearGroup == 8 ? 'Office Boy' : 'QR'

    const log = {
        Staff: getUserName(),
        Student: user.Name,
        Points: points,
        Time: getTime(),
        Reason: reason,
        StudentNumber: studentID
    };

    setLocalStorageItem('toast-qr', `<b>${points}</b> ${wording} been added to <b>${user.Name} (${studentID})</b> in <b>Year ${user.YearGroup}</b>.`);

    await updatePoints(points, studentID);
    await writeLog(log, false);
    redirect('/');
}