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
    if (getLocalStorageItem('temporaryUser') === null) {
        if (tempLog != message) {
            var LogMessage = message;
            var LogUser = user;
            var LogTime = Date.now();
    
            if (isUserStudent(user)) {
                var username = firebase.auth().currentUser.displayName;
                LogUser = username.substring(0, 1) + username.substring(username.indexOf(' '), username.length).replace(' ', '') + `(${user})`;
            }
            
            // Determine whether to send a security alert
            if (LogMessage.includes('tried to access') && LogMessage != 'User tried to access Developer Tools') {
                const uid = firebase.auth().currentUser.uid;

                var settings = {
                    "url": "https://rewards.stgregs.nsw.edu.au/api/v1/alert",
                    "method": "POST",
                    "timeout": 0,
                    "headers": {
                        "Authorization": `Bearer ${uid}`,
                        "Content-Type": "application/json"
                    },
                    "data": JSON.stringify({
                        "user": getUser(),
                        "reason": LogMessage,
                    }),
                };
                  
                $.ajax(settings).done(function (response) {
                    console.log(response);
                });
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
    const currentTime = `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`;
    const uid = firebase.auth().currentUser.uid;

    if (getLocalStorageItem('temporaryUser') === null) {
        var settings = {
            "url": "https://rewards.stgregs.nsw.edu.au/api/v1/time",
            "method": "POST",
            "timeout": 0,
            "headers": {
                "Authorization": `Bearer ${uid}`,
                "Content-Type": "application/json"
            },
            "data": JSON.stringify({
                "user": getUser(),
                "time": currentTime,
            }),
        };
        
        $.ajax(settings).done(function (response) {
            console.log(response);
        });

        writeAuditLog(`User loaded the dashboard`, getUser());
    }
}