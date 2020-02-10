//
//  authentication.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

firebase.auth().onAuthStateChanged(function(user) {
  if (user) {
    showError('green', 'Signing into account...');
    document.location.href = '../../';
  }
});

function login() {
  // Hide the Microsoft login button
  document.getElementById('microsoftLogin').style = 'display: none';

  showError('green', 'Signing into account...');

  firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION)
  .then(function() {
    return firebase.auth().signInWithEmailAndPassword(userField.value + "@stgregs.nsw.edu.au", passwordField.value);
  })
.catch(function(error) {
    showError('red', error.message);
  });
}

function loginWithMicrosoft() {
  // Hide the standard login button
  document.getElementById('login').style = 'display: none';

  // Show success message
  showError('green', 'Signing into account...');

  // Create instance of OAuthProvider using Microsoft ID
  var provider = new firebase.auth.OAuthProvider('microsoft.com');

  provider.setCustomParameters({
    // Optional "tenant" parameter in case you are using an Azure AD tenant.
    tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f'
  });

  firebase.auth().signInWithPopup(provider).then(function(result) {
    // User is signed in

    // IdP data available in result.additionalUserInfo.profile.

    // OAuth access token can also be retrieved:
    // result.credential.accessToken
    // OAuth ID token can also be retrieved:
    // result.credential.idToken
  }).catch(function(error) {
    // Handle error
    showError('red', 'An error occured: ' + error)
  })
}
