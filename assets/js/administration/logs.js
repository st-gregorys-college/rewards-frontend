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
        firebase.firestore().collection('AuditLogs').limit(50).orderBy('time', 'desc').get().then(logs => {
            logs.forEach(log => {
                var Message = log.data().message;
                var LogUser = log.data().user.toUpperCase();
                var LogTime = log.data().time;

                var prefix = '<strong style="color: green;">[SUCCESS] </strong>';

                Message.toLowerCase().includes('error') ? prefix = '<strong style="color: red;">[ERROR] </strong>' : '';
                Message.toLowerCase().includes('user tried to access') ? prefix = '<strong style="color: purple;">[SECURITY] </strong>' : '';

                var LogMessage = prefix + Message;

                // Make sure cooper beltrami (63895) does not show up in the logs because of the constant logging in and out that occurs during debugging
                if (LogUser != 'CBELTRAMI(63895)' && LogUser != '63895') {
                    document.getElementById('logsList').innerHTML += `<p style="font-size: 14px; margin: 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;"><strong style="padding-right: 6px;">[${LogTime}]</strong> <i>${LogUser}</i> <strong style="font-size: 20px; padding-left: 6px; padding-right: 6px;">&#8594;</strong><span title="${Message}"> ${LogMessage}</span></p>`;
                }
            });
        });

        alreadyQueried = true;
    }
}