
//!  ----------------------------------------------------------------------------------------------
//!
//!  /app/auth/login.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


/**
 * Focuses on the email input
 */
window.onload = () => {
    document.getElementById('email').focus();
}


/**
 * Attempts to login user if enter key is pressed within input
 */
document.getElementById('email').onkeydown = event => {
    if (event.key === 'Enter') loginWithMicrosoft();
}


/**
 * Show error message for login page
 * 
 * @param {String} message Error message 
 */
function showLoginError(message) {
    document.getElementById('login-error').innerText = message;
}


/**
 * Clear error message for login page
 */
function clearLoginError() {
    document.getElementById('login-error').innerText = '';
}


/**
 * Handles the microsoft login popup
 */
 async function loginWithMicrosoft() {
    const email = document.getElementById('email'); 

    let loginHint = email.value;

    clearLoginError();

    if (!loginHint) return showLoginError('Email or Student Number is required.');
    if (!loginHint.includes('@')) loginHint += '@stgregs.nsw.edu.au';

    if (!validateEmail(loginHint)) return showLoginError('Invalid Email or Student Number format.');

    disableInput('email');
    disableInput('login-button');

    // TODO: Prevent other email addresses from being used during login

    try {
        const provider = new firebase.auth.OAuthProvider('microsoft.com');

        // Link Azure AD
        provider.setCustomParameters({
            tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f',
            login_hint: loginHint
        });

        // Set persistence
        const rememberSwitch = document.getElementById('rememberMeSwitch');
        const switchCheckState = rememberSwitch.getAttribute('checked');

        await firebase.auth().setPersistence(
            firebase.auth.Auth.Persistence[switchCheckState ? 'LOCAL' : 'SESSION']
        );
    
        firebase.auth().signInWithPopup(provider).then(async auth => {
            const { additionalUserInfo: {
                profile: { givenName, surname }
            } } = auth;

            // TODO: Save microsoft graph api auth token
            // TODO: Update authentication claims
            addLoginHistory();

            let fullName = `${givenName} ${surname}`;

            if (loginHint.split('@')[0] === 'training05') {
                fullName = 'Cooper Beltrami';
            }

            // Update profile
            await firebase.auth().currentUser.updateProfile({
                displayName: fullName,
            });

            redirect('/');
        });
    } catch (error) {
        if (error.code === 'auth/popup-closed-by-user') {
            email.value = '';
            enableInput('email');
            enableInput('login-button');
        }
    }
}