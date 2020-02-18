//
//  authentication.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

firebase.auth().onAuthStateChanged(function(user) {
  if (user) {
    //document.getElementById('login').style = 'display: none';
    showError('green', 'Signing into account...');
    document.location.href = '../../';
  }
});

function showAdministratorLogin(){

  document.getElementById("userField").style = "display: block";
  document.getElementById("passwordField").style = "display: block";
  document.getElementById("login").style = "display: block";

  sizeInterface(540)

}

function login() {
  // Hide the Microsoft login button
  // document.getElementById('microsoftLogin').style = 'display: none';
  

  showError('green', 'Signing into account...');
  firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
  firebase.auth().signInWithEmailAndPassword(userField.value + '@stgregs.nsw.edu.au', passwordField.value).catch(function(error) {
    showError('red', error.message);
  });

  firebase.auth().onAuthStateChanged(function(user) {
    if (user) {
      var localStorage = window.localStorage;
      var uid = user.uid;
      var email = user.email;

      localStorage.setItem('userId', uid);
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userFirst', email.charAt(0).toUpperCase());
      localStorage.setItem('userLast', email.charAt(1).toUpperCase());
    }
  })
}

function loginWithMicrosoft() {
  // Create instance of OAuthProvider using Microsoft ID
  var provider = new firebase.auth.OAuthProvider('microsoft.com');

  provider.setCustomParameters({
    // Optional "tenant" parameter in case you are using an Azure AD tenant.
    tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f'
  });

  firebase.auth().signInWithPopup(provider).then(function(result) {
    // User is signed in

    // IdP data available in result.additionalUserInfo.profile.
    var localStorage = window.localStorage;
    
    localStorage.setItem('userId', result.user.uid);
    localStorage.setItem('userEmail', result.additionalUserInfo.profile.userPrincipalName);
    localStorage.setItem('userType', result.additionalUserInfo.profile.jobTitle);
    localStorage.setItem('userFirst', result.additionalUserInfo.profile.givenName);
    localStorage.setItem('userLast', result.additionalUserInfo.profile.surname);

    // OAuth access token can also be retrieved:
    // result.credential.accessToken
    // OAuth ID token can also be retrieved:
    // result.credential.idToken
  }).catch(function(error) {
    // Handle error
    if (error.message == 'The popup has been closed by the user before finalizing the operation.') {
      showError('red', 'User cancelled sign in attempt. Please refresh page and try again.');
    }else{
      showError('red', 'An error occurred: ' + error.message);
    }    
  })
}
