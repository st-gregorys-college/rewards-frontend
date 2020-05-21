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

function confirmParse() {
  parseString(parsedString.data)
}

function parseString(parsedString) {
    var objectsLength = parsedString.length
    
    // Starting at 1 to exclude headings
    for (i = 1; i < objectsLength - 1; i++) { 
      var studentData = {YearGroup: parsedString[i][0], HomeRoom: parsedString[i][1], Name: parsedString[i][2] + ' ' + parsedString[i][3].charAt(0).toUpperCase() + parsedString[i][3].slice(1).toLowerCase(), StudentNumber: parsedString[i][4]}
      console.log(studentData.StudentNumber)
      firebase.database().ref(`Users/Students/${studentData.StudentNumber}/`).once("value", snapshot=> {
        if (snapshot.val() == null){
          console.log(`Value equalled null. Student: ${studentData.StudentNumber}`)
          firebase.database().ref(`Users/Students/${studentData.StudentNumber}/`).update({
            YearGroup: studentData.YearGroup,
            HomeRoom: studentData.HomeRoom,
            Name: studentData.Name,
            StudentNumber: studentData.StudentNumber,
            Points: 0,
          })
        } else {
          console.log(`Value did not equal null. Student: ${studentData.StudentNumber}`)
          firebase.database().ref(`Users/Students/${studentData.StudentNumber}/`).update({
            YearGroup: studentData.YearGroup,
            HomeRoom: studentData.HomeRoom,
            Name: studentData.Name,
            StudentNumber: studentData.StudentNumber,
          })
        }
      })

      if (objectsLength - 2 == i) {
        document.getElementById('incorrect-input-error').style = 'display: block; color: green; margin-bottom: 0px;'
        document.getElementById('incorrect-input-error').innerText = 'Student homerooms have been imported successfully!'
      }
    }
}