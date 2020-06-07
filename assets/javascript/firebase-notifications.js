//!  ------------------------------------------------------------------------------------------
//!
//!  firebase-notifications.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function enableNotifications() {
  var isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (isMobile == false) {
    notificationPermission()
  }
}

function notificationPermission() {
    firebase.messaging().requestPermission().then(function() {
      console.log('Push Notification Permission Granted!')
        return firebase.messaging().getToken()
    }).then(function(token) {
      console.log('User FCM Token:', token)
        setUserToken(token)
    }).catch(function(err) {
        console.log('Error Occured: ', err)
    })
  
    firebase.messaging().onMessage(function(payload) {
      showNotificationAlert(payload)
    })
  }
  
  function showNotificationAlert(payload) {
    writeToElement(`exampleModalLongTitle`, `You Received Points!`)
    writeToElement(`modalText`, `${payload.notification.body}`)
    showElement(`modalOkayButton`)
  
    document.getElementById(`displayModalButton`).click()
  }