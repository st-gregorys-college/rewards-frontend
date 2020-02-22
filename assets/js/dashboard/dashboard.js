//
//  dashboard.js
//  St Gregory's College Rewards Web Application
//
//  Developed by Cooper Beltrami and Robert Bisset
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//
//  This source code is licenced between Cooper Beltrami and St Gregory's College
//

// -------------------------------------
// GLOBAL VARIABLES
// -------------------------------------

var localStorage = window.localStorage;
var database = firebase.database();


//  ------------------------------------
//  AUTHENTICATION
//  ------------------------------------

firebase.auth().onAuthStateChanged(function(user) {
    if (user == null) {
        window.location.href = "/pages/login/";
    }
})

function logOut() {
    firebase.auth().signOut();
}

function checkUserAccessLevel() {
    
}