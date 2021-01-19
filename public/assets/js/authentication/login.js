//!  ------------------------------------------------------------------------------------------
//!
//!  login.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


function loginWithMicrosoft() {
    var provider = new firebase.auth.OAuthProvider('microsoft.com');

    //!  VERY IMPORTANT - LINKS AZURE AD
    provider.setCustomParameters({
        tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f',
    });

    firebase.auth().signInWithPopup(provider).then(result => {
        var emailAddress = result.additionalUserInfo.profile.userPrincipalName;
        var userName = `${result.additionalUserInfo.profile.givenName} ${result.additionalUserInfo.profile.surname}`;

        // Update user profile
        firebase.auth().currentUser.updateProfile({
            displayName: userName,
            email: emailAddress
        }).catch(error => {
            console.log('login.js (line 27) - loginWithMicrosoft(): ', error);
        });
    }).catch(error => {
        console.log('login.js (line 30) - loginWithMicrosoft(): ', error);
    });
}

function showMicrosoftLogin(showMicrosoft) {
    let microsoftLogin = document.getElementsByClassName('center-container')[0];
    let adminLogin = document.getElementsByClassName('center-container')[1];

    if (showMicrosoft) {
        microsoftLogin.style = "display: block";
        adminLogin.style = "display: none";
    } else {
        microsoftLogin.style = "display: none";
        adminLogin.style = "display: block";
    }
}

function localAdminLogin() {
    let emailField = document.getElementsByTagName('input')[0];
    let passwordField = document.getElementsByTagName('input')[1];
    let emailString = "@stgregs.nsw.edu.au";

    firebase.auth().signInWithEmailAndPassword(emailField.value + emailString, passwordField.value).then(user => {
        
        // Update user profile
        firebase.auth().currentUser.updateProfile({
            email: user.email + emailString,
            displayName: emailField.value
        }).then(error => {
            console.log('login.js (line 60) - localAdminLogin(): ', error);
        });
    }).catch(error => {
        console.log('login.js (line 63) - localAdminLogin(): ', error);
    });
}