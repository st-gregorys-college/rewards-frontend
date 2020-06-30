//!  ------------------------------------------------------------------------------------------
//!
//!  logging.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------ 

var tempLog = '';

function writeAuditLog(message, user) {
    if (getLocalStorageItem('temporaryUser') === null && getUser() != 'training05' && getUser() != 'rbisset') {
        if (tempLog != message) {
            var LogMessage = message;
            var LogUser = user;
            var LogTime = Date.now();
    
            if (isUserStudent(user)) {
                var username = firebase.auth().currentUser.displayName;
                LogUser = username.substring(0, 1) + username.substring(username.indexOf(' '), username.length).replace(' ', '') + `(${user})`;
            }
    
            firebase.firestore().collection('AuditLogs').add({
                message: LogMessage,
                user: LogUser,
                time: LogTime,
            });

            tempLog = message;
        }
    }
}

function lastLoginTime() {
    if (getLocalStorageItem('temporaryUser') === null && getUser() != 'training05' && getUser() != 'rbisset') {
        var currentTime = `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`

        // Don't run if we are debugging and working on dev versions of the app - this can be removed in the production version
        if (isUserStudent(getUser())) {
            firebase.database().ref(`Users/Students/${getUser()}`).update({
                lastLogon: currentTime
            });

        } else {
            firebase.database().ref(`Users/Staff/${getUser()}`).update({
                lastLogon: currentTime
            });
        }

        writeAuditLog(`User loaded the dashboard`, getUser());
    }
}