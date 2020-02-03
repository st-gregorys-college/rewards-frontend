//
//  dashboard_search.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 03/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();
var studentData = [];
var studentCount = [];

function searchStudentData() {
  var index = 0;
  
  studentData = [];
  studentCount = [];

  clearAll();
  document.getElementById('error-text-search').style = "display: none";
  document.getElementById('error-text-search').innerText = "";

  if (document.getElementById('inputField').value.length == 0) {
    clearAll();
    document.getElementById('error-text-search').style = "display: block";
    document.getElementById('error-text-search').innerText = "Please enter a correct search query.";
  
  if (document.getElementById('inputField').value.length == 0) {
    document.getElementById('error-text-search').style() = "display:block"
    document.getElementById('error-text-search').innerText == "Please enter a correct search query."
  }else{
    var studentNumberQuery = firebase.database().ref('Students/').orderByChild('StudentNumber');
    var studentNameQuery = firebase.database().ref('Students/').orderByChild('FirstName');

    // TODO: Check if input is an integer and search for student number (isInteger())
    // TODO: Change forEach to only retreive top five re`sults instead of getting all records and adding five to the array.
    if (document.getElementById('inputField').value.startsWith('5') || document.getElementById('inputField').value.startsWith('6')) {
      studentNumberQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('StudentNumber').val().toString().startsWith(inputField.value.toString())) {
            if (index < 5) {
              studentData.push(childSnapshot.child('FirstName').val(), childSnapshot.child('LastName').val(), childSnapshot.child('StudentNumber').val());
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('FirstName').val() + ' ' + childSnapshot.child('LastName').val() + ' (' + childSnapshot.child('StudentNumber').val() + ')' + ' - ' + childSnapshot.child('Coins').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }else{
      studentNameQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('FirstName').val().toLowerCase().startsWith(inputField.value.toLowerCase()) || childSnapshot.child('LastName').val().toLowerCase().replace(" ", "").replace("'", "").startsWith(inputField.value.toLowerCase())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('FirstName').val(), childSnapshot.child('LastName').val(), childSnapshot.child('StudentNumber').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('FirstName').val() + ' ' + childSnapshot.child('LastName').val() + ' (' + childSnapshot.child('StudentNumber').val() + ')' + ' - ' + childSnapshot.child('Coins').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }
  }
}
