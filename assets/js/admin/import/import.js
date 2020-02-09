//
//  upload.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 09/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();
var parsedString;

function uploadCancelled() {
  // Refresh page in case user wants to try again
  document.location.href = '/pages/admin/import/';
}

function readFile() {
  const uploadFile = document.getElementById('importFile').files[0];
  var reader = new FileReader();
  
  document.getElementById('fileLabel').innerText = uploadFile.name;
  document.getElementById('incorrect-input-error').style = 'display: none;';

  // Check file type
  if (uploadFile.name.includes('.csv')) {
    if (uploadFile) {
      reader.readAsText(uploadFile, 'UTF-8');
  
      reader.onload = fileLoaded;
      reader.onerror = errorHandler;
    }
  }else{
    document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-error').innerText = 'Please import a CSV file, CSV file type supported only';
  }
}

function fileLoaded(event) {
  var fileString = event.target.result;
  parsedString = Papa.parse(fileString);
  
  importConfirmation();
}

function importConfirmation() {
  document.getElementById('displayModalButton').click();
  
}

function confirmParse() {
  parseString(parsedString.data);
}

function parseString(parsedString) {
  for (i = 1; i < parsedString.length; i++) {
    if (parsedString[i][0] != "") {
      var coins = parsedString[i][0];
      var yearGroup = parsedString[i][1];
      var firstName = parsedString[i][3];
      var lastName = parsedString[i][2];
      var studentNumber = parsedString[i][4];

      removeNode(coins, firstName, lastName, studentNumber, yearGroup)
    }
  }
}

function removeNode(coins, firstName, lastName, studentNumber, yearGroup) {
  firebase.database().ref('Students/').set({
    // Set nothing to remove node
  }, function(error) {
    if (error) {
      // Error while remove node
      document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Unexpected error while removing node from firebase: ' + error;
    } else {
      // Node successfully removed
      writeUserData(coins, firstName, lastName, studentNumber, yearGroup);
    }
  });
}

function writeUserData(coins, firstName, lastName, studentNumber, yearGroup) {  
  // Write to firebase database
  firebase.database().ref('Students/').child(studentNumber).set({
    Coins: coins,
    YearGroup: yearGroup,
    FirstName: firstName,
    LastName: lastName,
    StudentNumber: studentNumber
  }, function(error) {
    if (error) {
      // Error while adding data
      document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Unexpected error: ' + error;
    } else {
      // Data successfully imported
      document.getElementById('incorrect-input-error').style = 'display: block; color: green; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Data successfully imported.';
    }
  });
}

function errorHandler(event) {
  if (event.target.error.name == 'NotReadableError') {
    document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-error').innerText = 'File could not be read. Please import a valid file type.';
  }
}