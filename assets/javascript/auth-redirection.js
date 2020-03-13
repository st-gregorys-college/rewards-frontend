//!  ------------------------------------------------------------------------------------------
//!
//!  auth-redirection.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

firebase.auth().onAuthStateChanged(function(user) {
    let url = window.location.href

    // Deauthenticated users
    if (user == null) {
        
        // Rewards page redirect
        if (url.includes('/asset/pages/rewards/')) {
            window.location.href = "assets/pages/login/" //! fix this shit code which doesn't redirect to the login page when deauthenticated.
        }

        // Dashboard redirect
        window.location.href = "assets/pages/login/"
    } else if (user) {
        // Show page contents from hidden state
        document.getElementById('pageContent').style = 'display: block'
    }
})