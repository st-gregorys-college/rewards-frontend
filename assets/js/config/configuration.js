//!  ------------------------------------------------------------------------------------------
//!
//!  configuration.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

// Enable Firebase Emulator
const developmentDatabase = 'https://st-gregs-rewards-production-b8e0c.firebaseio.com/';
const productionDatabase = 'https://st-gregs-rewards-production.firebaseio.com';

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

console.log('%c Using Inspect Element and trying to reverse engineer our code will be logged! Trying to access forbidden pages will disable your account. Don\'t be stupid, we will find out!', 'font-size: 18px; color: red; font-weight: 600;');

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