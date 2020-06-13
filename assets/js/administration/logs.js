//!  ------------------------------------------------------------------------------------------
//!
//!  logs.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var alreadyQueried = false;

function getAuditLogs() {
    if (alreadyQueried == false ) {
        firebase.firestore().collection('AuditLogs').limit(50).get().then(logs => {
            if (logs.exists) {
                logs.forEach(log => {
                    var LogMessage = log.message;
                    var LogUser = log.user;
                    var LogTime = log.time;

                    console.log(LogMessage, LogUser, LogTime);
                });
            }
        });

        alreadyQueried = true;
    }
}