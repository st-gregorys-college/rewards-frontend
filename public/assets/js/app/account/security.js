//!  ------------------------------------------------------------------------------------------
//!
//!  /app/account/security.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


function loadSecurityInformation() {
    const account = document.getElementById('account');

    const { email } = firebase.auth().currentUser;

    
    account.innerText = email;
}