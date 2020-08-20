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