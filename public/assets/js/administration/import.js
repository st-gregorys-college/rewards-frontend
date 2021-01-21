//!  ------------------------------------------------------------------------------------------
//!
//!  import.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

// Add previous and current year to archive year dropdown
const currentYear = new Date().getFullYear();

document.getElementById('archive-year').innerHTML += `
  <option value="${currentYear - 1}">${currentYear - 1}</option>
  <option value="${currentYear}">${currentYear}</option>
`;

function uploadCancelled() {
    // Refresh page in case user wants to try again
    document.location.href = '/administration/'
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

function confirmParse(fullImport) {
  parseString(parsedString.data, fullImport)
}

function parseString(parsedString, fullImport) {
    var objectsLength = parsedString.length - 1;
    var studentData = [];
    var databaseStudentData = [];
    var dataValid = true;

    // Starting at 1 to exclude headings
    for (i = 1; i < objectsLength && dataValid; i++) {
      if (parsedString[i][0].length > 2) dataValid = false
      if (parsedString[i][1].length < 4) dataValid = false
      if ((parsedString[i][2] + ' ' + parsedString[i][3]).length < 5) dataValid = false
      if (parsedString[i][4].length != 5) dataValid = false

      studentData[i] = {YearGroup: parsedString[i][0], HomeRoom: parsedString[i][1], Name: parsedString[i][2] + ' ' + parsedString[i][3], StudentNumber: parsedString[i][4]};
    }

    if (dataValid && fullImport) {

      // No year is selected 
      if (document.getElementById("archive-year").value != "0") {

        // Put each student number in to databaseStudentData for local processing with no more reads.
        firebase.database().ref('/Users/').once('value', students => {
          students.forEach(student => {
            databaseStudentData.push(student.val().StudentNumber)
          });
        });

        studentData.forEach(element => {
          if (databaseStudentData.includes(element.StudentNumber)) {          
            firebase.database().ref(`/Users/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
              Archived: false
            });

            // Remove user from databaseStudentData
            databaseStudentData.splice(databaseStudentData.indexOf(element.StudentNumber), 1)
            
          } else {          
            firebase.database().ref(`/Users/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
              Points: 0,
              TotalPoints: 0,
              MeritPoints: 0,
              TotalAwards: 0,
              YearPoints: {
                [getYear()]: 0
              },
              Archived: false
            });
            console.log(`${element.StudentNumber} has been created as a new user.`)
          }
        });

        // Archive any students left in databaseStudentData.
        databaseStudentData.forEach(element => {
          firebase.database().ref(`/Users/${element}/`).update({
            Archived: true,
            HomeRoom: `${element.HomeRoom}${document.getElementById('archive-year').value}`
          });
          console.log(`${element} has been archived.`)
        });
      } else {
        document.getElementById('full-import-error-text').style.display = "block"
        document.getElementById('full-import-error-text').innerHTML = "<strong>Error: Please select an archive year.</strong>";
      }
    }

    if (dataValid && !fullImport) {

      console.log("Data is valid.")

      studentData.forEach(element => {
        console.log(element);

        firebase.database().ref(`/Users/${element.StudentNumber}/`).once('value', snapshot => {
          if (snapshot.val() == null) {          
            firebase.database().ref(`/Users/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
              Points: 0,
              TotalPoints: 0,
              MeritPoints: 0,
              TotalAwards: 0,
              YearPoints: {
                [getYear()]: 0
              },
              Archived: false,
            });
          } else {          
            firebase.database().ref(`/Users/${element.StudentNumber}/`).update({
              YearGroup: element.YearGroup,
              HomeRoom: element.HomeRoom,
              Name: element.Name,
              StudentNumber: element.StudentNumber,
              Archived: false,
            });
          }
        });
      });
    
    
      document.getElementById('incorrect-input-error').style = 'display: block; color: green; margin-bottom: 0px;';
      document.getElementById('incorrect-input-error').innerText = 'Student data has been imported successfully!';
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
  document.getElementById('positiveMeritsModalButton').click();
}

function parseMeritContent(meritFile, sendEmail) {
  var fileData = meritFile.data;
  var studentMerits = [];

  // Add data into an object
  for (i = 1; i < fileData.length - 1; i++) {
    studentMerits.push({StudentNumber: fileData[i][0], Date: fileData[i][1], Subject: fileData[i][8], TeacherMessage: fileData[i][12], Teacher: fileData[i][17], Year: fileData[i][23], Name: fileData[i][19] + " " + fileData[i][18].toUpperCase()});
  }

  //Sort the Collated
  studentMerits.sort(sortArrayByKey('StudentNumber'));

  // Keep track of the current students points
  var counter = 1;

  // Assign points
  for (i = 0; i < studentMerits.length; i++) {
    var StudentNumber = studentMerits[i].StudentNumber;
    var pointMod = pointModifiers[studentMerits[i].Year - 7];
    
    // Keep track of whether we are on the last record so we don't try to access the last record +1
    var lastRecord = 1

    if (i == studentMerits.length - 1) lastRecord = 0

    if (studentMerits[i].StudentNumber != studentMerits[i + lastRecord].StudentNumber || lastRecord == 0) {

      var pointsToGive = counter * positiveMeritValue * pointMod

      firebase.database().ref(`/Users/${StudentNumber}`).update({
        Points: firebase.database.ServerValue.increment(pointsToGive),
        TotalPoints: firebase.database.ServerValue.increment(pointsToGive),
        YearPoints: {
          [getYear()]: firebase.database.ServerValue.increment(pointsToGive)
        },
      });
      
      counter = 1;
      
    } else {
      counter ++;
    }
    
    var teacherFirstName = studentMerits[i].Teacher.replace(`'`, '').substring(studentMerits[i].Teacher.indexOf(' '), studentMerits[i].Teacher.length).toLowerCase().replace(' ', '');
    var teacherLastName = studentMerits[i].Teacher.replace(',', '').substring(0, studentMerits[i].Teacher.indexOf(' ')).toLowerCase().replace(' ', '');
    var teacherCode = (teacherFirstName.substring(0, 1) + teacherLastName).replace("'", ''); // Make sure to remove ' from names

    firebase.database().ref(`Logs/Students/${StudentNumber}`).push({
      Reason: "Positive Merit",
      Comment: studentMerits[i].TeacherMessage,
      Subject: studentMerits[i].Subject,
      Time: getTime(),
      Points: positiveMeritValue * pointMod,
      Staff: teacherCode,
      Name: studentMerits[i].Name,
      StudentNumber: studentMerits[i].StudentNumber,
      Email: sendEmail
    });

    firebase.database().ref(`Logs/PositiveMerits/${teacherCode}`).push({
      Reason: "Positive Merit",
      Comment: studentMerits[i].TeacherMessage,
      Subject: studentMerits[i].Subject,
      Time: getTime(),
      Points: positiveMeritValue * pointMod,
      Staff: teacherCode,
      Name: studentMerits[i].Name,
      StudentNumber: studentMerits[i].StudentNumber,
      Email: sendEmail
    });

  }
  
  firebase.database().ref(`Logs/Imports/`).push({
    Time: getTime(),
    positiveMeritValue: positiveMeritValue,
    NumberOfMerits: studentMerits.length,
    Staff: getUser(),
    Type: "POSITIVEMERITS"
  });

  document.getElementById('incorrect-input-error-merits').innerText = "Positive Merits imported successfully."
  document.getElementById('incorrect-input-error-merits').style = 'display: block; color: green; margin-bottom: 0px';
}

// Bulk Rewards
function readBulkRewardsFile() {
  const uploadFile = document.getElementById('importBulkRewards').files[0];
  var reader = new FileReader();
  
  document.getElementById('bulkRewardsLabel').innerText = uploadFile.name;
  document.getElementById('incorrect-input-error-bulk-rewards').style = 'display: none;';

  // Check file type
  if (uploadFile.name.includes('.csv')) {
    if (uploadFile) {
      reader.readAsText(uploadFile, 'UTF-8');
  
      reader.onload = bulkRewardsFileLoaded;
      reader.onerror = bulkRewardsErrorHandler;
    }
  } else {
    document.getElementById('incorrect-input-error-bulk-rewards').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-error-bulk-rewards').innerText = 'Please import a CSV file, CSV file type supported only';
  }
}

function bulkRewardsErrorHandler(event) {
  if (event.target.error.name == 'NotReadableError') {
    document.getElementById('incorrect-input-bulk-rewards').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('incorrect-input-bulk-rewards').innerText = 'File could not be read. Please make sure the file is in a .CSV format and data is in a readable format.';
  }
}

function bulkRewardsFileLoaded(event) {
  var fileString = event.target.result;
  parsedString = Papa.parse(fileString);

  var numberOfRewards = (parsedString.data.length - 1);

  var rewardsWording = 'rewards';

  if (numberOfRewards == 1) {
    rewardsWording = 'reward';
  }

  document.getElementById('bulkRewardsModalDescription').innerText = `${numberOfRewards} ${rewardsWording} will be processed.`;
  document.getElementById('bulkRewardsModalButton').click();
}

function parseBulkRewardsContent(csvFile) {
  var fileData = csvFile.data
  var studentMerits = []
  var dataValid = true
  var failedLineNumber = 0

  // Add data into an object
  for (i = 1; i < fileData.length - 1 && dataValid; i++) {
    if (fileData[i][0].length != 5) dataValid = false
    if (fileData[i][1].length > 2) dataValid = false
    if (fileData[i][3].length < 4 || fileData[i][3].includes(" ")) dataValid = false

    if (dataValid == false) failedLineNumber = [i]

    fileData[i][3] = fileData[i][3].replace("'","")

    studentMerits.push({StudentNumber: fileData[i][0], Points: fileData[i][1], Reason: fileData[i][2], Teacher: fileData[i][3]})
  }

  if (dataValid) {
    console.log("Data is valid. Proceeding to add points")
    //Sort the Collated
    studentMerits.sort(sortArrayByKey('StudentNumber'))

    // Keep track of the current students points
    var counter = 1

    // Assign points
    for (i = 0; i < studentMerits.length; i++) {
      var StudentNumber = studentMerits[i].StudentNumber
      var studentName = ""

      // Keep track of whether we are on the last record so we don't try to access (last record +1)
      var lastRecord = 1

      if (i == studentMerits.length - 1) lastRecord = 0

      if (studentMerits[i].StudentNumber != studentMerits[i + lastRecord].StudentNumber || lastRecord == 0) {

        // Get the current student year group
        firebase.database().ref(`/Users/${studentMerits[i].StudentNumber}`).once('value', snapshot => {
          studentName = snapshot.val().Name
          var pointMod = pointModifiers[snapshot.val().YearGroup - 7]
          var pointsToGive = counter * pointMod

          firebase.database().ref(`/Users/${StudentNumber}`).update({
            Points: firebase.database.ServerValue.increment(pointsToGive),
            TotalPoints: firebase.database.ServerValue.increment(pointsToGive),
            YearPoints: {
              [getYear()]: firebase.database.ServerValue.increment(pointsToGive)
            },
          });
          
          counter = 1
        });
        
      } else {
        counter += studentMerits[i].Points
      }

        firebase.database().ref(`Logs/Students/${studentMerits[i].StudentNumber}`).push({
          Reason: studentMerits[i].Reason,
          Time: getTime(),
          Points: studentMerits[i].Points,
          Staff: studentMerits[i].Teacher,
        });

        firebase.database().ref(`Logs/Staff/${studentMerits[i].Teacher}`).push({
          Reason: studentMerits[i].Reason,
          Time: getTime(),
          Points: studentMerits[i].Points,
          Student: studentName,
          StudentNumber: studentMerits[i].StudentNumber,
        });


    }

    document.getElementById('incorrect-input-error-bulk-rewards').innerText = "Reward points imported successfully."
    document.getElementById('incorrect-input-error-bulk-rewards').style = 'display: block; color: green; margin-bottom: 0px'
  } else {
    document.getElementById('incorrect-input-error-bulk-rewards').innerText = `Reward points data is not valid! Please check line ${failedLineNumber}.`
    document.getElementById('incorrect-input-error-bulk-rewards').style = 'display: block; color: red; margin-bottom: 0px'
  }
}