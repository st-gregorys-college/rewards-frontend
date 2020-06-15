//!  ------------------------------------------------------------------------------------------
//!
//!  logging.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------ 

var writeAuditLog = ((message, user) => {
    return writeAuditLog = new Promise((resolve, reject) => {
        var DayNum = getDate().substring(8, 10);
        var DayStr = getDate().substring(0, 3);
        var Month = getDate().substring(4, 7);
        var Time = convertTime(getDate().substring(16, getDate().length));
    
        var LogMessage = message + '.';
        var LogUser = user;
        var LogTime = `${DayStr} ${DayNum} ${Month} - ${Time}`;

        if (isUserStudent(user)) {
            var username = firebase.auth().currentUser.displayName;
            LogUser = username.substring(0, 1) + username.substring(username.indexOf(' '), username.length).replace(' ', '') + `(${user})`;
        }
    
        firebase.firestore().collection('AuditLogs').add({
            message: LogMessage,
            user: LogUser,
            time: LogTime,
        }).then(() => {
            resolve('Created Audit Log.');
        }).catch(() => {
            reject('Failed to Create Audit Log.');
        });
    });
});