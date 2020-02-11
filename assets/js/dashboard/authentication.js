//
//  dashboard_authentication.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

firebase.auth().onAuthStateChanged(function(user) {
  if (user != null) {
    // User logged in successfully
  }else {
    window.location.href = '/pages/login/';
  }
});

function logout() {
  firebase.auth().signOut();
}

function checkUserAccessLevel() {
  var localStorage = window.localStorage;
      
  console.log(localStorage.getItem('userId'));
  console.log(localStorage.getItem('userEmail'));
  console.log(localStorage.getItem('userName'));

  if (localStorage.getItem('userType') == 'Day Student' || 'Boarder') {
    if (localStorage.getItem('userEmail') == '63895@stgregs.nsw.edu.au') {
      isStaff();
    }else{
      isStudent();
    }    
  }else{
    isStaff();
  }
}

function isAdministrator() {
  console.log('Administrator Access Rights');
  loadStaff();
}

function isStaff() {
  console.log('Staff Access Rights');
  loadStaff();
  checkStaffExists();
}

function loadStaff() {
  loadStaffInterface();
  getReasons();
  getCoins();
  loginAvatar();
}

function checkStaffExists() {
  // Check to see if staff userId already exists in database, if not then create a new user and add a time of creation date
}

function isStudent() {


  console.log('Student Access Rights');
}

function addStaffToDatabase(userType) {
  var staffQuery = firebase.database().ref('Users/').child('Staff/');
  var adminQuery = firebase.database().ref('Users/').child('Administrator/');
}

function loginAvatar() {
  var localStorage = window.localStorage;
  var name = '';
  var initials = '';

  name = localStorage.getItem('userName');
  initials = name.charAt(0) + name.charAt(" " + 1);

  console.log(initials)
  //document.getElementById('avatarInitials').innerText = initials;
}