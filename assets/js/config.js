//
//  config.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 21/12/2019
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

// Define Firebase configuration
var firebaseConfig = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: "https://st-gregs-rewards-production.firebaseio.com",
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
};

// Initialise Firebase Core
firebase.initializeApp(firebaseConfig);
firebase.analytics()

// Initialise Firebase Cloud Messagaing
const messaging = firebase.messaging()