//
//  upload.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 09/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();

function readFile() {
  const uploadFile = document.getElementById('inputGroupFile01').files[0];
  var reader = new FileReader();

  if (uploadFile) {
    reader.readAsText(readFile, 'UTF-16');

    reader.onload = fileLoaded;
    reader.onerror = errorHandler;
  }
  // TODO: Close File
}

function fileLoaded(event) {
  var fileString = event.target.result;
  var parsedString = Papa.parse(fileString);

  parseString(parsedString.data);
}

function parseString(parsedString) {
  var arrayLength = parsedString.length;

  for (i = 1; i < parsedString.length; i++) {
    if (parsedString[i][0] != "") {
      var coins = parsedString[i][0];
      var yearGroup = parsedString[i][1];
      var firstName = parsedString[i][2];
      var lastName = parsedString[i][3];
      var studentNumber = parsedString[i][4];

      writeUserData(coins, firstName, lastName, studentNumber, yearGroup);
    }
  }
}

function writeUserData(coins, firstName, lastName, studentNumber, yearGroup) {
  firebase.database().ref('Students/' + studentNumber).set({
    Coins: coins,
    YearGroup: yearGroup,
    FirstName: firstName,
    LastName: lastName,
    StudentNumber: studentNumber
  });
}

function errorHandler(event) {
  if (event.target.error.name == 'NotReadableError') {
    console.log('File could not be read');
  }
}
