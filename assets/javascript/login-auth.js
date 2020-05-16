//!  ------------------------------------------------------------------------------------------
//!
//!  login-auth.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function showAdministratorLogin() {
  document.getElementById("userField").style = "display: block";
  document.getElementById("passwordField").style = "display: block";
  document.getElementById("login").style = "display: block";

  sizeInterface(540)
}

function login() {
    var userField = `${document.getElementById('userField').value}@stgregs.nsw.edu.au`
    var passwordField = document.getElementById('passwordField').value

    showError('green', 'Signing into account...' , 'login-error')

    firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL)
    firebase.auth().signInWithEmailAndPassword(userField, passwordField).catch(function(err) {
        showError('red', err.message, 'login-error')
    })

    firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
            setLocalStorageItem('userId', user.uid)
            setLocalStorageItem('userEmail', user.email)
            setLocalStorageItem('userFirst', user.email.charAt(0))
            setLocalStorageItem('userLast', user.email.charAt(1))
        }
    })
}

function loginWithMicrosoft() {
    var provider = new firebase.auth.OAuthProvider('microsoft.com')

    provider.setCustomParameters({
        tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f'
    })

    firebase.auth().signInWithPopup(provider).then(function(result) {
        firebase.database().ref(`Users/Students/${result.additionalUserInfo.profile.userPrincipalName.substring(0, 5)}/`).update({
            microsoftToken: result.credential.accessToken,
        }).then(function(error) {
            if (error) {
                console.log(error)
            } else {
                setLocalStorageItem('userId', result.user.uid)
                setLocalStorageItem('userEmail', result.additionalUserInfo.profile.userPrincipalName)
                setLocalStorageItem('userType', result.additionalUserInfo.profile.jobTitle)
                setLocalStorageItem('userFirst', result.additionalUserInfo.profile.givenName)
                setLocalStorageItem('userLast', result.additionalUserInfo.profile.surname)
            }
        })
    }).catch(function(err) {
        showError('red', err.message, 'login-error')
    })
}