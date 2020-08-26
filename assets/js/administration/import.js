//!  ------------------------------------------------------------------------------------------
//!
//!  import.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function uploadCancelled() {
    // Refresh page in case user wants to try again
    document.location.href = '/pages/administration/'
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
  } else {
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
    var objectsLength = parsedString.length;
    var studentData = [];
    var dataValid = true;
    
    // Starting at 1 to exclude headings
    for (i = 1; i < objectsLength - 1; i++) { 
      studentData[i] = {YearGroup: parsedString[i][0], HomeRoom: parsedString[i][1], Name: parsedString[i][2] + ' ' + parsedString[i][3], StudentNumber: parsedString[i][4]};
    }

    // Data validation
    studentData.forEach(element => {
      if (element.YearGroup.length > 2) dataValid = false
      if (element.HomeRoom.length > 5) dataValid = false
      if (element.Name.length < 5) dataValid = false
      if (element.StudentNumber.length != 5) dataValid = false
    });


    if (dataValid) {
      studentData.forEach(element => {
        console.log(element);

        firebase.database().ref(`Users/Students/${element.StudentNumber}/`).once('value', snapshot => {
          if (snapshot.val() == null) {          
            firebase.database().ref(`Users/Students/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
              Points: 0,
              TotalPoints: 0,
              MeritPoints: 0,
              TotalAwards: 0,
            });
            
          } else {          
            firebase.database().ref(`Users/Students/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
            });
          }
        });
      });

      document.getElementById('incorrect-input-error').style = 'display: block; color: green; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Student homerooms have been imported successfully!';
    } else {
      document.getElementById('incorrect-input-error').style = 'display: block; color: red; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Data is not valid!';
    }
}

function readMeritFile() {
  const uploadFile = document.getElementById('importMeritFile').files[0];
  var reader = new FileReader();
  
  document.getElementById('fileMeritLabel').innerText = uploadFile.name;
  document.getElementById('incorrect-input-error-merits').style = 'display: none;';

  // Check file type
  if (uploadFile.name.includes('.csv')) {
    if (uploadFile) {
      reader.readAsText(uploadFile, 'UTF-8');
  
      reader.onload = meritFileLoaded;
      reader.onerror = meritErrorHandler;
    }
  } else {
    document.getElementById('incorrect-input-error-merits').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-error-merits').innerText = 'Please import a CSV file, CSV file type supported only';
  }
}

function meritErrorHandler(event) {
  if (event.target.error.name == 'NotReadableError') {
    document.getElementById('incorrect-input-error-merits').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-error-merits').innerText = 'File could not be read. Please make sure the file is in a .CSV format and data is in a readable format.';
  }
}

function meritFileLoaded(event) {
  var fileString = event.target.result;
  parsedString = Papa.parse(fileString);

  var numberOfMerits = (parsedString.data.length - 2);

  var meritWording = 'merits';

  if (numberOfMerits == 1) {
    meritWording = 'merit';
  }

  document.getElementById('positiveMeritsModalDescription').innerText = `${numberOfMerits} ${meritWording} will be processed.`;
  document.getElementById('postiveMeritsModalButton').click();
}

function parseMeritContent(meritFile, sendEmail) {
  var fileData = meritFile.data;
  var studentMerits = [];

  // Add data into an object
  for (i = 1; i < fileData.length - 1; i++) {
    studentMerits.push({StudentNumber: fileData[i][0], Date: fileData[i][1], Subject: fileData[i][8], TeacherMessage: fileData[i][12], Teacher: fileData[i][17]});
  }

  //Sort the Collated
  studentMerits.sort(sortArrayByKey('StudentNumber'));

  // Keep track of the current students points
  var counter = 1;

  // Assign points
  for (i = 0; i < studentMerits.length; i++) {
    var currentStudentNumber = studentMerits[i].StudentNumber;
    // Keep track of whether we are on the last record so we don't try to access the last record +1
    var lastRecord = 1

    if (i == studentMerits.length - 1) lastRecord = 0

    if (studentMerits[i].StudentNumber != studentMerits[i + lastRecord].StudentNumber || lastRecord == 0) {

      // Get the current student points
      firebase.database().ref(`Users/Students/${currentStudentNumber}`).once('value', snapshot => {
        var yearGroup = parseInt(snapshot.val().YearGroup);
        var pointMod = pointModifiers[yearGroup - 7];

        var updatedPoints = (snapshot.val().Points + counter * positiveMeritWorth) * pointMod;
        var updatedTotalPoints = (snapshot.val().TotalPoints + counter * positiveMeritWorth) * pointMod;
  
        // Update the points with new value
        firebase.database().ref(`Users/Students/${currentStudentNumber}`).update({
          Points: updatedPoints,
          TotalPoints: updatedTotalPoints
        });

        // Update current year running total
        firebase.database().ref(`Users/Students/${currentStudentNumber}`).update({
          [getYear()]: updatedTotalPoints
        });
      });
      
      counter = 1;
      
    } else {
      counter ++;
    }
    
    var teacherFirstName = studentMerits[i].Teacher.replace(`'`, '').substring(studentMerits[i].Teacher.indexOf(' '), studentMerits[i].Teacher.length).toLowerCase().replace(' ', '');
    var teacherLastName = studentMerits[i].Teacher.replace(',', '').substring(0, studentMerits[i].Teacher.indexOf(' ')).toLowerCase().replace(' ', '');
    var teacherCode = (teacherFirstName.substring(0, 1) + teacherLastName).replace("'", ''); // Make sure to remove ' from names

    // Get student name - literally all this does and its costing us money :) unless we can get this from the sentral files and process the name
    firebase.database().ref(`Users/Students/${currentStudentNumber}`).once('value', snapshot => {
  
      firebase.database().ref(`Logs/Students/${currentStudentNumber}`).push({
        Reason: "Positive Merit",
        TeacherComment: studentMerits[i].TeacherMessage,
        Subject: studentMerits[i].Subject,
        Time: getDate(),
        Points: positiveMeritWorth,
        Staff: teacherCode,
        StudentName: snapshot.val().Name,
        StudentNumber: studentMerits[i].StudentNumber,
        Emailed: sendEmail
      });

      firebase.database().ref(`Logs/Positive_Merits/${teacherCode}`).push({
        Reason: "Positive Merit",
        TeacherComment: studentMerits[i].TeacherMessage,
        Subject: studentMerits[i].Subject,
        Time: getDate(),
        Points: positiveMeritWorth,
        Staff: teacherCode,
        StudentName: snapshot.val().Name,
        StudentNumber: studentMerits[i].StudentNumber,
        Emailed: sendEmail
      });
    });
  }

  document.getElementById('incorrect-input-error-merits').innerText = "Positive Merits imported successfully."
  document.getElementById('incorrect-input-error-merits').style = 'display: block; color: green; margin-bottom: 0px';
}