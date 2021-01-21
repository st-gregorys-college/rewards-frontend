//!  ------------------------------------------------------------------------------------------
//!
//!  interface.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var dropdownSelected = false;

function showDropDown(elementID) {

    if (dropdownSelected == false) {
      clearStudents();

      // Show all students dropdowns
      if (elementID != 5) {
        document.getElementById('studentInformation' + elementID).style = 'display: block';
        document.getElementById('studentObject' + elementID).style = 'display: block';

        dropdownSelected = true;
      }

    } else {
      
        // Show number of dropdowns depending on how many students are returned from search
        for (i = 0; i < returnedStudentCount; i++) {
        document.getElementById('studentInformation' + i).style = 'display: none';
        document.getElementById('studentObject' + i).style = 'display: block';
        }

        dropdownSelected = false;
    }
}
  
function clearStudentInformation() {
    for (i = 0; i < 5; i++) {
      document.getElementById('studentInformation' + i).style = 'display: none';
    }
}
  
function clearStudents() {
    for (i = 0; i < 5; i++) {
      document.getElementById('studentObject' + i).style = 'display: none';
    }
}

function clearStudentsMulti() {
  for (i = 0; i < 5; i++) {
    document.getElementById('multiStudentObject' + i).style = 'display: none';
  }
}
  
function clearCoinInputs() {
    for (i = 0; i < 5; i++) {
      document.getElementById('coinDisplayInput' + i).style = 'display: none';
      document.getElementById('coinInput' + i).value = '';
    }
}
  
function clearReasonInputs() {
    for (i = 0; i < 5; i++) {
      document.getElementById('reasonField' + i).style = 'display: none';
    }
}

function clearReasonModifications() {
    for (i = 0; i < 5; i++) {
    document.getElementById('reasonDropDown' + i).innerText = 'Select Reason';
    }
}
  
function showAllStudents() {
    for (i = 0; i < 5; i++) {
      document.getElementById('studentObject' + i).style = 'display: block;';
    }
}
  
  // Make sure to hide the input when another student is selected.
function showReasonInput() {
    clearReasonInputs();
  
    for (i = 0; i < 5; i++) {
        document.getElementById('reasonDropDown' + i).innerText = 'Other';
        document.getElementById('reasonField' + i).style = 'display: block';
    }
}

  
function clearAll() {
    clearStudentInformation();
    clearStudents();
    clearReasonInputs();
    clearReasonModifications()
}
  
function clearDropDowns() {
    clearStudents();
    clearStudentInformation();
    showAllStudents();
}

function showMultiSearch(showMulti) {
  if (showMulti) {
    document.getElementById('multiSearchInterface').style = "display: block";
    document.getElementById('inputFieldMulti').focus();
    document.getElementById('searchInterface').style = "display: none";
  } else {
    document.getElementById('multiSearchInterface').style = "display: none";
    document.getElementById('searchInterface').style = "display: block";
  }
}

var selectedStudents = {};
var selectedReason = '';
var numberOfSelectedStudents = 0;

function selectMultiStudent(id) {
  let studentDescription = document.getElementById(id).innerText;
  let studentName = studentDescription.substring(0, studentDescription.indexOf('(') - 1);
  let studentInfo = studentDescription.substring(studentDescription.indexOf('('), studentDescription.length);
  let studentNumber = studentInfo.substring(studentInfo.indexOf('(') + 1, studentInfo.indexOf('(') + 6);
  let studentYearGroup = studentInfo.substring(studentInfo.indexOf('/') + 1, studentInfo.length - 1);

  if ((!(studentNumber in selectedStudents))) {
    document.getElementById('multi-student-selected').innerHTML += `
    <div class="selected-student-item alert alert-primary" studentNumber="${studentNumber}" id="selectedStudent${numberOfSelectedStudents}" onclick="removeSelectedStudent(this.id)"><strong>${studentName}</strong> ${studentInfo}</div>`;

    selectedStudents[studentNumber] = {
      Name: studentName,
      YearGroup: studentYearGroup,
    };

    numberOfSelectedStudents++;
  }

  if (Object.keys(selectedStudents).length >= 2) {
    document.getElementById('saveMultiStudents').style.display = 'block';
  }
}

function removeSelectedStudent(id) {
  let studentNumber = document.getElementById(id).getAttribute('studentNumber');

  delete selectedStudents[studentNumber];

  document.getElementById(id).remove();

  if (Object.keys(selectedStudents).length < 2) {
    document.getElementById('saveMultiStudents').style.display = 'none';
  }
}

// TODO: Similar to the green stamps where you can open a view of all the students who received green stamps at that time, do the same thing for the multi-students
function saveMultiStudents() {
  let studentNumbers = Object.keys(selectedStudents);
  let currentYear = getYear();

  console.log('Number of Selected Students:', studentNumbers.length);

  for (i = 0; i < studentNumbers.length; i++) {
    let studentNumber = studentNumbers[i];
    let studentName = selectedStudents[studentNumber].Name;
    let studentYearGroup = parseInt(selectedStudents[studentNumber].YearGroup);

    let points = pointModifiers[studentYearGroup - 7];

    if (selectedReason == 'Flag Boy') points = 0.5 * pointModifiers[studentYearGroup - 7];

    // Log the awarded points and update then on the students profile
    var logData = {
        Staff: getUser(),
        Student: studentName,
        Points: points,
        Time: getTime(),
        Reason: selectedReason,
        StudentNumber: studentNumber
    };

    console.log(studentNumber, studentName);

    // Write the logs to database and update each students points
    writeLog(logData, false);

    console.log(`Logs written for ${studentNumber}, ${studentName}`)

    // firebase.database().ref(`/Users/${studentNumber}`).once('value', user => {
    //   var updatedTotal = parseInt(user.val().Points) + parseInt(points);
    //   var updatedTotalPoints = parseInt(user.val().TotalPoints) + parseInt(points);
    //   var updatedYearPoints = parseInt(user.val()[currentYear]) + parseInt(points);

    //   firebase.database().ref(`/Users/${studentNumber}`).update({
    //       Points: updatedTotal,
    //       TotalPoints: updatedTotalPoints,
    //       [getYear()]: updatedYearPoints
    //   });
    // });

    console.log(`Points written for ${studentNumber}, ${studentName}`)

    firebase.database().ref(`/Users/${studentNumber}`).update({
      Points: firebase.database.ServerValue.increment(points),
      TotalPoints: firebase.database.ServerValue.increment(points),
      YearPoints: {
        [getYear()]: firebase.database.ServerValue.increment(pointsToGive)
      },
    });
  }

  document.getElementById('modalText').innerHTML = `<strong>${studentNumbers.length} </strong>students have received points for <strong>${selectedReason}</strong>.`;
  document.getElementById('modalOkayButton').setAttribute('onclick', 'redirect(`./`)');
  clickElement('displayModalButton');
}