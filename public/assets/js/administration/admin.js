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