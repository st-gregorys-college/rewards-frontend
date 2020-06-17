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
        firebase.firestore().collection('AuditLogs').get().then(logs => {
            var logArray = [];

            logs.forEach(log => {
                var Message = log.data().message;
                var LogUser = log.data().user.toUpperCase();
                var LogTime = log.data().time;

                var hourTime = convertTime12to24(LogTime.substring(13, LogTime.length));
                var hourDay = LogTime.substring(4, 13);

                logArray.push({Message: Message, User: LogUser, Time: LogTime, HourTime: (hourTime.length == 4) ? `${hourDay}0${hourTime}` : hourDay + hourTime});
            });

            logArray.sort(sortArrayByKey('HourTime', 'desc'));

            // Keep track of the last message's day
            var lastDay = '';

            logArray.forEach(logItem => {
                var prefix = '<strong style="color: green;">[SUCCESS] </strong>';

                logItem.Message.toLowerCase().includes('error') ? prefix = '<strong style="color: red;">[ERROR] </strong>' : '';
                logItem.Message.toLowerCase().includes('user tried to access') ? prefix = '<strong style="color: purple;">[SECURITY] </strong>' : '';
                logItem.Message.toLowerCase().includes('new user has been created') ? prefix = '<strong style="color: brown;">[USER] </strong>' : '';

                var LogMessage = prefix + logItem.Message;

                // Make sure cooper beltrami (63895) does not show up in the logs because of the constant logging in and out that occurs during debugging
                if (logItem.User != 'CBELTRAMI(63895)' && logItem.User != '63895' && logItem.User != 'rbisset') {
                    var currentDay = logItem.Time.substring(0, 6);

                    var DayNum = getDate().substring(8, 10);
                    var DayStr = getDate().substring(0, 3);
                    var Month = getDate().substring(4, 7);

                    if (lastDay != currentDay) {
                        var day = '';
                        (logItem.Time.substring(0, 10) == `${DayStr} ${DayNum} ${Month}`) ? day = 'Today' : day = logItem.Time.substring(0, 10);

                        document.getElementById('logsList').innerHTML += `<p style="margin-top: 20px; margin-bottom: 20px; font-size: 15px; font-weight: 600;">------------------------------------------------------------ ${day} ------------------------------------------------------------</p>`
                    }

                    document.getElementById('logsList').innerHTML += `<p style="font-size: 14px; margin: 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;"><strong style="padding-right: 6px;">[${logItem.Time}]</strong> <i>${logItem.User}</i> <strong style="font-size: 20px; padding-left: 6px; padding-right: 6px;">&#8594;</strong><span title="${logItem.Message}"> ${LogMessage}</span></p>`;
                
                    lastDay = currentDay;
                }
            });
        });

        alreadyQueried = true;
    }
}