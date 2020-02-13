//
//  authentication.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

firebase.auth().onAuthStateChanged(function(user) {
  if (user != null) {
    // User logged in successfully
    document.getElementById('content').style = 'display: block;';
  }else {
    window.location.href = '/pages/login/';
  }
});

function logout() {
  firebase.auth().signOut();
}

// TODO: Function needs to check in this order:
// Check in database is user is an administrator or not
// Check if user is staff member or not
// Check if user is a student or not
// If user is none of the following produce error which states user must seek admin assistance

function checkUserAccessLevel() {
  checkInterfaceSize();

  var localStorage = window.localStorage;
  var flag = true;

  if (localStorage.getItem('userEmail') == '63895@stgregs.nsw.edu.au' || localStorage.getItem('userEmail') == 'bvetrano@stgregs.nsw.edu.au' || localStorage.getItem('userEmail') == 'rbisset@stgregs.nsw.edu.au' || localStorage.getItem('userEmail') == 'pputland@stgregs.nsw.edu.au' || localStorage.getItem('userEmail') == 'hmcwilliams@stgregs.nsw.edu.au') {
    // Administrator access
    isAdministrator();
  }else if (localStorage.getItem('userType') == 'Day Student' || localStorage.getItem('userType') == 'Boarder' || localStorage.getItem('userEmail') == 'itsupport@stgregs.nsw.edu.au') {
    // Student access
    isStudent();
  }else if (flag == true) {
    isStaff();
  }else {
    // Guest user
  }

  loginAvatar();
}

function isAdministrator() {
  console.log('Administrator Access Rights');
  loadPrivileged();
  showNavBar();
}

function isStaff() {
  console.log('Staff Access Rights');
  loadPrivileged();
  checkStaffExists();
}

function loadPrivileged() {
  document.getElementById('privilegedInterface').style = 'display: block';
  loadPrivilegedInterface();  
  getReasons();
  getCoins();
}

function checkStaffExists() {
  // Check to see if staff userId already exists in database, if not then create a new user and add a time of creation date
}

function isStudent() {
  console.log('Student Access Rights');
  document.getElementById('studentInterface').style = 'display: block';
}

function showNavBar() {
  for (i = 0; i < 3; i++) {
    document.getElementById('adminLink' + i).style = 'display: block';
  }
}

function addStaffToDatabase(userType) {
  var staffQuery = firebase.database().ref('Users/').child('Staff/');
  var adminQuery = firebase.database().ref('Users/').child('Administrator/');
}

function loginAvatar() {
  var localStorage = window.localStorage;
  var initials;
  initials = localStorage.getItem('userFirst').charAt(0).toUpperCase() + localStorage.getItem('userLast').charAt(0).toUpperCase();
  document.getElementById('avatarInitials').innerText = initials;
}