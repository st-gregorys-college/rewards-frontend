//!  ------------------------------------------------------------------------------------------
//!
//!  logging.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------ 

function writeAuditLog(message, user) {
    var DayNum = getDate().substring(8, 10);
    var DayStr = getDate().substring(0, 3);
    var Month = getDate().substring(4, 7);
    var Time = convertTime(getDate().substring(16, getDate().length));

    var LogMessage = message + '.';
    var LogUser = user;
    var LogTime = `${DayStr} ${DayNum} ${Month} - ${Time}`

    firebase.firestore().collection('AuditLogs').doc().set({
        message: LogType,
        user: LogUser,
        time: LogTime,
    });
}