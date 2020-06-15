//!  ------------------------------------------------------------------------------------------
//!
//!  login.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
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
        var microsoftToken = result.credential.accessToken;

        var userId = emailAddress.substring(0, emailAddress.indexOf('@'))

        // Set Microsoft OAuth Token
        setLocalStorageItem('microsoftToken', microsoftToken);

        // Update user profile
        firebase.auth().currentUser.updateProfile({
            displayName: userName,
            email: emailAddress,
        }).catch(error => {
            console.log('login.js (line 27) - loginWithMicrosoft(): ', error);

            writeAuditLog(`login.js (line 27) - loginWithMicrosoft(): ${error}`, userId).then(() => {
                console.log('Created new audit log.');
            });
        });
    }).catch(error => {
        console.log('login.js (line 30) - loginWithMicrosoft(): ', error);
        
        writeAuditLog(`login.js (line 30) - loginWithMicrosoft(): ${error}`, 'N/A').then(() => {
            console.log('Created new audit log.');
        });
    });
}