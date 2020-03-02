//
//  config.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 21/12/2019
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

// Define Firebase configuration
var firebaseConfig = {
    apiKey: "AIzaSyA8d0asqOLpxgubqNx4lwZ6-uxJJNZX8eU",
    authDomain: "gregscoin-wellbeing.firebaseapp.com",
    databaseURL: "https://gregscoin-wellbeing.firebaseio.com",
    projectId: "gregscoin-wellbeing",
    storageBucket: "gregscoin-wellbeing.appspot.com",
    messagingSenderId: "49422817302",
    appId: "1:49422817302:web:3c828a511ddbc391e6fd37",
    measurementId: "G-JQ263VN1W1"
};

// Initialise Firebase Core
firebase.initializeApp(firebaseConfig);

// Initialise Firebase Cloud Messagaing
const messaging = firebase.messaging()