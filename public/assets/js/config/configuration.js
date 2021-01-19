//!  ------------------------------------------------------------------------------------------
//!
//!  configuration.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

// Define database's
const developmentDatabase = "https://st-gregs-rewards-production-b8e0c.firebaseio.com/";
const productionDatabase = "https://st-gregs-rewards-production.firebaseio.com";

// Firebase Config
var config = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: '',
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
};

// Change which database is used for local development copy
if (window.location.href.includes('http://localhost') || window.location.href.includes('http://127.0.0.1')) {
    config.databaseURL = developmentDatabase
} else {
    config.databaseURL = productionDatabase
}

firebase.initializeApp(config);
firebase.analytics();

console.log('%c Using Inspect Element and trying to reverse engineer our code will be logged! Trying to access forbidden pages will disable your account.', 'font-size: 18px; color: red; font-weight: 600;');

window.oncontextmenu = function () {
    if (isUserStudent(getUser())) {
        writeAuditLog(`User tried to access Developer Tools`, getUser());
    }
}

document.onkeydown = function (e) {
     if (window.event.keyCode == 123 || e.button == 2 && isUserStudent(getUser())) {
        writeAuditLog(`User tried to access Developer Tools`, getUser());
     }
}

//! DON'T TOUCH THIS, THIS IS TEMP AND WILL BE IMPLEMENTED PROPERLY LATER.
function userPresence() {
    // since I can connect from multiple devices or browser tabs, we store each connection instance separately
    // any time that connectionsRef's value is null (i.e. has no children) I am offline
    var myConnectionsRef = firebase.database().ref(`Users/Staff/${getUser()}`);

    // stores the timestamp of my last disconnect (the last time I was seen online)
    var lastOnlineRef = firebase.database().ref(`Users/Staff/${getUser()}/lastOnline`);

    var connectedRef = firebase.database().ref('.info/connected');
    connectedRef.on('value', function(snap) {
    if (snap.val() === true) {
        // We're connected (or reconnected)! Do anything here that should happen only if online (or on reconnect)
        var con = myConnectionsRef.push();

        // When I disconnect, remove this device
        con.onDisconnect().remove();

        // Add this device to my connections list
        // this value could contain info about the device or a timestamp too
        con.set(true);

        // When I disconnect, update the last time I was seen online
        lastOnlineRef.onDisconnect().set(firebase.database.ServerValue.TIMESTAMP);
    }
    });
}