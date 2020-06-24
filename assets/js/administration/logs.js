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
        firebase.firestore().collection('AuditLogs').limitToLast(200).orderBy('time').get().then(logs => {
            var logArray = [];

            logs.forEach(log => {
                var Message = log.data().message;
                var LogUser = log.data().user.toUpperCase();
                var LogTime = new Date(log.data().time).toString().substring(0, 24);

                logArray.push({Message: Message, User: LogUser, Time: LogTime});
            });

            logArray.forEach(logItem => {
                var prefix = '<strong style="color: green;">[SUCCESS] </strong>';

                logItem.Message.toLowerCase().includes('error') ? prefix = '<strong style="color: red;">[ERROR] </strong>' : '';
                logItem.Message.toLowerCase().includes('user tried to access') ? prefix = '<strong style="color: purple;">[SECURITY] </strong>' : '';
                logItem.Message.toLowerCase().includes('new user has been created') ? prefix = '<strong style="color: brown;">[USER] </strong>' : '';

                var LogMessage = prefix + logItem.Message;

                document.getElementById('logsList').innerHTML = `<p style="font-size: 14px; margin: 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;"><strong style="padding-right: 6px;">[${logItem.Time}]</strong> <i>${logItem.User}</i> <strong style="font-size: 20px; padding-left: 6px; padding-right: 6px;">&#8594;</strong><span title="${logItem.Message}"> ${LogMessage}</span></p>` + document.getElementById('logsList').innerHTML;

            });
        });

        alreadyQueried = true;
    }
}