//!  ------------------------------------------------------------------------------------------
//!
//!  messaging.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function enableNotifications() {
    var isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile == false) {
        getNotificationPermission();
    }
}

function getNotificationPermission() {
    firebase.messaging().requestPermission().then(() => {
        return firebase.messaging().getToken();
    }).then(token => {
        setUserToken(token);
    }).catch(error => {
        console.log('messaging.js (line 25) - getNotificationPermission(): ', error);
    });

    firebase.messaging().onMessage(payload => {
        // TODO: SHOW NOTIFICATION ALERT MODAL
        console.log(payload);
    });
}

function setUserToken(token) {
    firebase.database().ref(`Users/Students/${getUser()}`).update({
        fcmToken: token
    }).catch(error => {
        console.log('messaging.js (line 38) - setUserToken(): ', error);
    });
}