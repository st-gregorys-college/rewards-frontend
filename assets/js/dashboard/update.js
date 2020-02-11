//
//  update.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var reason = '';

var coins = 0;
var index = '';

function updateStudentData(id) {
  var database = firebase.database();
  index = id.replace('save', '');
  
  var coinReference = database.ref('Students/').child(studentData[index][1]);
  
  document.getElementById('error-text-save').style = 'display: none;';

  if (document.getElementById('coinDropDown' + index).innerText == 'Coin Selection' || document.getElementById('reasonDropDown' + index).innerText == 'Reason Selection') {
    document.getElementById('error-text-save').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('error-text-save').innerText = 'Please enter the required information before submitting';
  }else {    
    coinReference.once('value', function(snapshot) {
      if (document.getElementById('coinDropDown' + index).innerText == 'Other') {
        if (document.getElementById('coinInput' + index).value.length == 0) {
          document.getElementById('error-text-save').style = 'display: block; color: red; margin-bottom: 0px;';
          document.getElementById('error-text-save').innerText = 'Please select a coin modification';
        }else {
          coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinInput' + index).value, 10);
          coinReference.update({'Coins': coins});
        }    
      }else{
        coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinDropDown' + index).innerText.replace('Coins: +', ''), 10);
        coinReference.update({'Coins': coins});
      }
    });

    if (document.getElementById('reasonDropDown' + index).innerText == 'Other') {
      console.log(document.getElementById('reasonField' + index).value.length);
      if (document.getElementById('reasonField' + index).value.length == 0) {
        document.getElementById('error-text-save').style = 'display: block; color: red margin-bottom: 0px';
        document.getElementById('error-text-save').innerText = 'Please enter a reason modification';
      }else {
        reason = document.getElementById('reasonField' + index).value;
        writeIncident();
      }
      
    }else{
      reason = document.getElementById('reasonDropDown' + index).innerText;
      writeIncident();
    }
  }
}

function writeIncident() {
  console.log(studentData[index][1]);
  var reasonReference = database.ref('Logs/').child(studentData[index][1]);

  // TODO: Replace with a proper function which returns the part of the date requried for this function to operate
  var time = new Date();
  time = time.toString().replace('GMT+1100 (Australian Eastern Daylight Time)', '')

  // TODO: Check to make sure storage contains name, if not, report default teacher id
  var localStorage = window.localStorage;
  var loggedByTeacher = localStorage.getItem('userName');

  var newPushRequest = reasonReference.push();

  newPushRequest.set({
    Reason: reason,
    TimeDate: time,
    RecordedBy: loggedByTeacher
  });

  document.getElementById('error-text-save').style = 'display: block; color: green; margin-bottom: 0px;';
  document.getElementById('error-text-save').innerText = 'Changes made successfully!';
}