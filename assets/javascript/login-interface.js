//!  ------------------------------------------------------------------------------------------
//!
//!  login-interface.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function sizeInterface(containterHeight) {
    var div0 = document.getElementById('loginContainer');
    var divWidth = 520;
    var divHeight = containterHeight;

    // show the login page upon load
    document.getElementById('pageContent').style = "display: block"

    var windowWidth = document.documentElement.clientWidth;
    var windowHeight = document.documentElement.clientHeight;
    div0.style = 'background-color: white; width: ' + divWidth + 'px; height: ' + divHeight + 'px; margin-left: ' + ((windowWidth / 2) - (divWidth / 2)) + 'px; margin-top: ' + ((windowHeight / 2) - (divHeight / 2)) + 'px;';
}