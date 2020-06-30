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
const numberOfItemsToQuery = 250;

function getAuditLogs() {

    // Make sure it only queries firestore if the user specifies they would like to view audit logs - do this once
    if (alreadyQueried == false) {
        firebase.firestore().collection('AuditLogs').limitToLast(numberOfItemsToQuery).orderBy('time').get().then(logs => {
            var logArray = [];

            // var tempMessage = '';
            // var tempUser = '';

            logs.forEach(log => {
                var Message = log.data().message;
                var LogUser = log.data().user.toUpperCase();
                var LogTime = new Date(log.data().time).toString().substring(0, 24);

                if (LogUser != 'TRAINING05') {

                    // this line can be removed - just to condense logs at this point
                    // make the following line conditional somehow. a button or dropdown.
                    //if (Message != tempMessage && LogUser != tempUser) {
                        logArray.push({Message: Message, User: LogUser, Time: LogTime});

                        // tempMessage = Message;
                        // tempUser = LogUser;
                   //}
                }
            });

            var index = 0;

            logArray.forEach(logItem => {
                var prefix = '<strong style="color: green;">[SUCCESS] </strong>';
                var StudentNumber = (logItem.User.includes('(')) ? logItem.User.substring(logItem.User.indexOf('(') + 1, logItem.User.indexOf(')')) : null;

                logItem.Message.toLowerCase().includes('error') ? prefix = '<strong style="color: red;">[ERROR] </strong>' : '';
                logItem.Message.toLowerCase().includes('user tried to access') ? prefix = '<strong style="color: purple;">[SECURITY] </strong>' : '';
                logItem.Message.toLowerCase().includes('new user has been created') ? prefix = '<strong style="color: brown;">[USER] </strong>' : '';

                var LogMessage = prefix + logItem.Message;

                document.getElementById('logsList').innerHTML = `<p style="font-size: 14px; margin: 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;"><strong style="padding-right: 6px;">[${logItem.Time}]</strong> <i ${(StudentNumber == null) ? '' : `style="cursor: hand" onclick="loadStudentProfile(this.id)" id="logItem${index}" studentNumber="${StudentNumber}"`}>${logItem.User}</i> <strong style="font-size: 20px; padding-left: 6px; padding-right: 6px;">&#8594;</strong><span title="${logItem.Message}"> ${LogMessage}</span></p>` + document.getElementById('logsList').innerHTML;
                
                index++;
            });
        });

        alreadyQueried = true;
    }
}