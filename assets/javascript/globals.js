//!  ------------------------------------------------------------------------------------------
//!
//!  globals.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

var localStorage = window.localStorage
var allStudentsData = []

var positiveMeritWorth = 0

firebase.database().ref('Items/PositiveMerit/Value').on('value', snapshot => {
    positiveMeritWorth = parseInt(snapshot.val())
})