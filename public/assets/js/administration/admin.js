//!  ------------------------------------------------------------------------------------------
//!
//!  admin.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function syncProfilePictures() {
    allStudents.forEach(student => {
        var studentNumber = student.StudentNumber;

        try {
            firebase.storage().ref(`student-profile-pictures/${studentNumber}.jpg`).getDownloadURL().then(url => {
                firebase.database().ref(`/Users/${studentNumber}`).update({
                    profileUrl: url
                });
            });
        } catch {
            console.log('Profile picture does not exist!');
        }
    });
}
// firebase.database().ref('/Logs/Audit/').once('value', logs => {
//     const logList = document.getElementById('audit-logs');

//     console.log(logs.val());

//     logs.forEach(log => {
//         logList.innerHTML = `<p>[${new Date(log.val().Time).toString().split('GMT')[0]}] ${log.val().User} --> ${log.val().Action}</p>` + logList.innerHTML;
//     });
// });