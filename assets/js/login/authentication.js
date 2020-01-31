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
  showError('green', 'Signing into account...');

  firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION)
  .then(function() {
    return firebase.auth().signInWithEmailAndPassword(userField.value + "@stgregs.nsw.edu.au", passwordField.value);
  })
.catch(function(error) {
    showError('red', error.message);
  });
}
