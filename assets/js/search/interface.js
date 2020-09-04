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
    document.getElementById('searchInterface').style = "display: none";
  } else {
    document.getElementById('multiSearchInterface').style = "display: none";
    document.getElementById('searchInterface').style = "display: block";
  }
}

var selectedStudents = [];
var numberOfSelectedStudents = 0;

function selectMultiStudent(id) {
  let studentDescription = document.getElementById(id).innerText;
  let studentName = studentDescription.substring(0, studentDescription.indexOf('('));
  let studentInfo = studentDescription.substring(studentDescription.indexOf('('), studentDescription.length);
  let studentNumber = studentInfo.substring(studentInfo.indexOf('(') + 1, studentInfo.indexOf('(') + 6);

  // Check to see if the student is already selected
  if (!selectedStudents.includes(studentInfo)) {
    document.getElementById('multi-student-selected').innerHTML += `
    <div class="selected-student-item alert alert-primary" studentNumber="${studentNumber}" id="selectedStudent${numberOfSelectedStudents}" onclick="removeSelectedStudent(this.id)"><strong>${studentName}</strong> ${studentInfo}</div>`;

    selectedStudents.push(studentInfo);
    numberOfSelectedStudents++;
  }

  if (selectedStudents.length == 0) {
    document.getElementById('saveMultiStudents').removeAttribute('disabled');
  } else {
    document.getElementById('saveMultiStudents').setAttribute('disabled', 'true');
  }
}

//TODO: Find some way to remove the selected student from the array
function removeSelectedStudent(id) {
  selectedStudents.forEach(student => {
    if (student == S)
  });
  document.getElementById(id).remove();
}

function getAllSelectedStudents() {
  let selectedStudentsList = document.getElementById('multi-student-selected');

  console.log(selectedStudentsList);
}