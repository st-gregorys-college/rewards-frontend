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

    // Make sure it only queries firestore if the user specifies they would like to view audit logs - do this once
    if (alreadyQueried == false) {
        firebase.firestore().collection('AuditLogs').limit(25).orderBy('time').get().then(logs => {
            logs.forEach(log => {
                var LogMessage = log.data().message;
                var LogUser = log.data().user.toUpperCase();
                var LogTime = log.data().time;

                document.getElementById('logsList').innerHTML += `<p style="font-size: 12px; margin: 0;"><strong style="padding-right: 6px;">[ ${LogTime} ]</strong> ${LogUser} <strong style="font-size: 18px; padding-left: 6px; padding-right: 6px;">&#8594;</strong> ${LogMessage}</p>`;
            });
        });

        alreadyQueried = true;
    }
}