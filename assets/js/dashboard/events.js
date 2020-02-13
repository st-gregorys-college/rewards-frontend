//
//  dashboard_events.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 03/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

document.getElementById('studentName0').addEventListener('click', function() {
  showDropDown(0);
});

document.getElementById('studentName1').addEventListener('click', function() {
  showDropDown(1);
});

document.getElementById('studentName2').addEventListener('click', function() {
  showDropDown(2);
});

document.getElementById('studentName3').addEventListener('click', function() {
  showDropDown(3);
});

document.getElementById('studentName4').addEventListener('click', function() {
  showDropDown(4);
});

document.getElementById('inputField').addEventListener('input', function() {
  searchStudentData();
});
