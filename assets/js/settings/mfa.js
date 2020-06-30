//!  ------------------------------------------------------------------------------------------
//!
//!  mfa.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function enableMFA() {

    // Enable recaptcha requried for multi factor authentication
    window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('sign-up-button', {
        'size': 'invisible',
        'callback': function(response) {

          // reCAPTCHA solved, you can proceed with phoneAuthProvider.verifyPhoneNumber(...).
          onSolvedRecaptcha();
        }
    });
}

function onSolvedRecaptcha() {
    var appVerifier = new firebase.auth.RecaptchaVerifier(container);

    user.multiFactor.getSession().then(function(multiFactorSession) {

        // Specify the phone number and pass the MFA session.
        var phoneInfoOptions = {
            phoneNumber: phoneNumber,
            session: multiFactorSession
        };

        var phoneAuthProvider = new firebase.auth.PhoneAuthProvider();

        // Send SMS verification code.
        return phoneAuthProvider.verifyPhoneNumber(phoneInfoOptions, appVerifier).then(function(verificationId) {
            // verificationId will be needed for enrollment completion.


        })
    });
}

