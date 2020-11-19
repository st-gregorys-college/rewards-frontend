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
    
    if (isMobile == false && getLocalStorageItem('temporaryUser') === null) {
        getNotificationPermission();
    }
}

function getNotificationPermission() {
    firebase.messaging().requestPermission().then(() => {
        console.log('Notification Permission Granted.')
        return firebase.messaging().getToken();
    }).then(token => {
        setUserToken(token);
    }).catch(error => {
        console.log('messaging.js (line 25) - getNotificationPermission(): ', error);
    });

    firebase.messaging().onMessage(payload => {
        console.log(payload);
        showNotificationAlert(payload);
    });
}

function setUserToken(token) {
    if (getLocalStorageItem('temporaryUser') === null) {
        const uid = firebase.auth().currentUser.uid;

        try {
            var settings = {
                "url": "https://australia-southeast1-st-gregs-rewards-production.cloudfunctions.net/webApi/api/v1/token",
                "method": "POST",
                "timeout": 0,
                "headers": {
                    "Authorization": `Bearer ${uid}`,
                    "Content-Type": "application/json"
                },
                "data": JSON.stringify({
                    "user": getUser(),
                    "token": token,
                }),
            };
            
            $.ajax(settings).done(function (response) {
                console.log(response);
            });
        } catch (error) {
            console.log(error);
        }
    }
}

function showNotificationAlert(payload) {
    writeToElement('exampleModalLongTitle', 'You Received Points!');
    writeToElement('modalText', `${payload.notification.body}`);
    showElement('modalOkayButton');
  
    clickElement('displayModalButton');
}