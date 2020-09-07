//!  ------------------------------------------------------------------------------------------
//!
//!  interface.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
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

let allLogData = [];

//! This does not work for some reason. Students just get an absolute whack ton of points and im not sure why.... also seem to not do all of the students e.g. 14 students selected only 10 receive points 
function saveMultiStudents() {
  let studentNumbers = Object.keys(selectedStudents);

  for (i = 0; i < studentNumbers.length; i++) {
    let studentNumber = studentNumbers[i];
    let studentName = selectedStudents[studentNumber].Name;
    let points = 1;

    if (selectedReason == 'Flag Boy') {
      points = 0.5;
    }

    // Log the awarded points and update then on the students profile
    var logData = {
        Staff: getUser(),
        Student: studentName,
        Points: points,
        Time: getDate(),
        Reason: selectedReason,
        StudentNumber: studentNumber
    };

    allLogData.push(logData);
  }

  //! Functions are not here which use logData and update student point, it does not work!
  for (i = 0; i < studentNumbers.length; i++) {
    let studentNumber = studentNumbers[i];
    let points = 1;

    if (selectedReason == 'Flag Boy') {
      points = 0.5;
    }

    writeLog(allLogData[i], false);
    updatePoints(points, studentNumber, false);
  }

  document.getElementById('modalText').innerHTML = `${studentNumbers.length} students have received points for ${selectedReason}.`;
  window.location.href = '/';
  clickElement('displayModalButton');
}