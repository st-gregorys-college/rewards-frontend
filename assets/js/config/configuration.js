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
const emulatorDatabase = 'http://localhost:9000?ns=st-gregs-rewards-production';
const productionDatabase = 'https://st-gregs-rewards-production.firebaseio.com';

const useEmulators = false;

if (useEmulators) {
    firebase.functions().useFunctionsEmulator('http://localhost:5001');

    firebase.firestore().settings({
        host: 'localhost:8080',
        ssl: false,
    });
}

// Firebase Config
var config = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: productionDatabase,
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
};

firebase.initializeApp(config);
firebase.analytics();

console.log('%c Using Inspect Element and trying to reverse enginner our code will be logged! Trying to access forbidden pages will disable your account. Don\'t be stupid, we will find out!', 'font-size: 18px; color: red; font-weight: 600;');

window.oncontextmenu = function () {
    return false;
 }
 document.onkeydown = function (e) { 
     if (window.event.keyCode == 123 ||  e.button == 2) {
         return false;
     } else if (window.event.keyCode == 17 && window.event.keyCode == 16 && window.event.keyCode == 73) {
        return false;
     } 
 }