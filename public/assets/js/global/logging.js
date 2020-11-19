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

    //! Try and stop cristian/others from making audit logs, checks the length which they most of the time put as something shorter
    //! Make sure this function is only called when a student or staff member at making the request. Make sure this doesn't run at any other time.
    
    if (message.length > 20) {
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
                //! if (LogMessage.includes('tried to access') && LogMessage != 'User tried to access Developer Tools') {
    
                // This should now create a security alert if a user attempts to access develop tools. This will be a false positive most of the time.
                if (LogMessage.includes('tried to access')) {
                    const uid = firebase.auth().currentUser.uid;
    
                    try {
                        var settings = {
                            "url": "https://australia-southeast1-st-gregs-rewards-production.cloudfunctions.net/webApi/api/v1/alert",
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
                    } catch (error) {
                        console.log(error);
                    }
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
}

function lastLoginTime() {
    const currentTime = `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`;
    const uid = firebase.auth().currentUser.uid;

    if (getLocalStorageItem('temporaryUser') === null) {
        var settings = {
            "url": "https://australia-southeast1-st-gregs-rewards-production.cloudfunctions.net/webApi/api/v1/time",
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