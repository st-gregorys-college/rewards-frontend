//
//  dashboard_authentication.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

firebase.auth().onAuthStateChanged(function(user) {
  if (user != null) {
    document.getElementById('content').style = 'display: block';
  }else {
    window.location.href = '/pages/login/';
  }
});

function logout() {
  firebase.auth().signOut();
}
