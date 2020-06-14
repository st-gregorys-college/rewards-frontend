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
const useEmulator = true;

// Firebase Config
var config = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: "https://st-gregs-rewards-production.firebaseio.com",
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
};

if (useEmulator) {

    // Configure Firestore
    // firebase.firestore().settings({
    //     host: "localhost:8080",
    //     ssl: false
    // });

    // Configure Firebase Functions
    firebase.functions().useFunctionsEmulator("http://localhost:5001");

    // Configure Realtime Database
    config.databaseURL = 'http://localhost:9000?ns=st-gregs-rewards-production';
}

firebase.initializeApp(config);
firebase.analytics();