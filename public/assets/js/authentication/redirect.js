//!  ------------------------------------------------------------------------------------------
//!
//!  redirect.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

firebase.auth().onAuthStateChanged(user => {
    
    // Login Redirection
    if (user) {
        if (isUserStudent(getUser())) {
            firebase.database().ref(`Users/Students/${getUser()}/disabled`).on('value', user => {
                if (user.val() == true) {
                    writeToElement('logging-in-message', '<p style="font-size: 12px; color: red;">Your account is disabled. Please visit IT.</p>');
                } else {
                    if (document.title == "St Greg\'s Rewards - Login") {
                        writeToElement('logging-in-message', 'Signing in...');
                        writeAuditLog(`User has logged into dashboard`, getUser());
                        loginAuthRedirection();
                    }
                }
            });
        } else {
            firebase.database().ref(`Users/Staff/${getUser()}/disabled`).on('value', user => {
                if (user.val() == true) {                    
                    writeToElement('logging-in-message', '<p style="font-size: 12px; color: red;">Your account is disabled. Please visit IT.</p>');
                } else {
                    if (document.title == "St Greg\'s Rewards - Login") {
                        writeToElement('logging-in-message', 'Signing in...');
                        writeAuditLog(`User has logged into dashboard`, getUser());
                        loginAuthRedirection();
                    }
                }
            });
        }
    } else {
        if (document.title != "St Greg\'s Rewards - Login") {
            redirectUser('./../../pages/login');
        }
    }
});

function loginAuthRedirection() {
    if (isUserStudent(getUser()) == false) {
        redirectUser('../../');
    } else {
        removeLocalStorageItem('microsoftToken');
        redirectUser('../../');
    }
}