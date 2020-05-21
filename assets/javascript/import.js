//
//  upload.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 09/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function uploadCancelled() {
  // Refresh page in case user wants to try again
  document.location.href = '../../../assets/pages/administration'
}

function readFile() {
  const uploadFile = document.getElementById('importFile').files[0]
  var reader = new FileReader()
  
  document.getElementById('fileLabel').innerText = uploadFile.name
  document.getElementById('incorrect-input-error').style = 'display: none;'

  // Check file type
  if (uploadFile.name.includes('.csv')) {
    if (uploadFile) {
      reader.readAsText(uploadFile, 'UTF-8')
  
      reader.onload = fileLoaded
      reader.onerror = errorHandler
    }
  }else{
    document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;'
    document.getElementById('incorrect-input-error').innerText = 'Please import a CSV file, CSV file type supported only'
  }
}

function errorHandler(event) {
    if (event.target.error.name == 'NotReadableError') {
      document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;'
      document.getElementById('incorrect-input-error').innerText = 'File could not be read. Please make sure the file is in a .CSV format and data is in a readable format.'
    }
}

function fileLoaded(event) {
    var fileString = event.target.result
    parsedString = Papa.parse(fileString)

    importConfirmation()
}

function importConfirmation() {
    document.getElementById('displayModalButton').click()
}

function confirmParse(replaceData) {
  parseString(parsedString.data)
}

function parseString(parsedString) {
    var objectsLength = parsedString.length
    
    // Starting at 1 to disclude headings
    for (i = 1; i < objectsLength -1; i++) {
      var yearGroup = parsedString[i][0]
      var homeroomCode = parsedString[i][1]
      var firstName = parsedString[i][2]
      var lastName = parsedString[i][3]
      var studentNumber = parsedString[i][4]

      var fullName = firstName + ' ' + lastName.charAt(0).toUpperCase() + lastName.slice(1).toLowerCase()

      firebase.database().ref(`Users/Students/${studentNumber}/`).update({
        YearGroup: yearGroup,
        HomeRoom: homeroomCode,
        Name: fullName,
        StudentNumber: studentNumber,
        Points: 0,
      })

      if (objectsLength - 2 == i) {
        document.getElementById('incorrect-input-error').style = 'display: block; color: green; margin-bottom: 0px;'
        document.getElementById('incorrect-input-error').innerText = 'Student homerooms have been imported successfully!'
      }
    }
}