//
//  dashboard_elements.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var showingDropDown = false;
var dropDownId = '';

function showDropDown(elementId) {
  if (showingDropDown == false) {
    clearStudents();

    for (i = 0; i < studentCount.length; i++) {
      if (elementId == i) {
        document.getElementById('studentInformation' + i).style = 'display: block';
        document.getElementById('studentObject' + i).style = 'display: block';

        showingDropDown = true
      }
    }
  }else{
    for (i = 0; i < studentCount.length; i++) {
      document.getElementById('studentObject' + i).style = 'display: block';
    }

    clearStudentInformation();
    showingDropDown = false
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

function clearCoinModifications() {
  for (i = 0; i < 5; i++) {
    document.getElementById('coinDropDown' + i).innerText = 'Coin Selection';
  }
}

function clearReasonModifications() {
  for (i = 0; i < 5; i++) {
  document.getElementById('reasonDropDown' + i).innerText = 'Reason Selection';
  }
}

function showAllStudents() {
  for (i = 0; i < 5; i++) {
    document.getElementById('studentObject' + i).style = 'display: block;';
  }
}

//make sure to hide the input when another student is selected.
function showCoinInput() {
  clearCoinInputs();

  for (i = 0; i < 5; i++) {
      document.getElementById('coinDropDown' + i).innerText = 'Other';
      document.getElementById('coinDisplayInput' + i).style = 'display: block';
  }
}

//make sure to hide the input when another student is selected.
function showReasonInput() {
  clearReasonInputs();

  for (i = 0; i < 5; i++) {
      document.getElementById('reasonDropDown' + i).innerText = 'Other';
      document.getElementById('reasonField' + i).style = 'display: block';
  }
}

function modifyCoins(index) {
  clearCoinInputs();

  if (index == 0) {
    for (i = 0; i < 5; i++) {
      document.getElementById('coinDropDown' + i).innerText = 'Coins: +1';
    }
  }else if (index == 1) {
    for (i = 0; i < 5; i++) {
      document.getElementById('coinDropDown' + i).innerText = 'Coins: +5';
    }
  }else if (index == 2) {
    for (i = 0; i < 5; i++) {
      document.getElementById('coinDropDown' + i).innerText = 'Coins: +10';
    }
  }
}

// TODO: Dynamically load reasons from database
// function modifyReasons(index) {
//   clearReasonInputs();

//   if (index == 0) {
//     for (i = 0; i < 5; i++) {
//       document.getElementById('reasonDropDown' + i).innerText = 'Reason: Green Stamp';
//     }

//   }else if (index == 1) {
//     for (i = 0; i < 5; i++) {
//       document.getElementById('reasonDropDown' + i).innerText = 'Reason: Helping Another Student';
//     }

//   }else if (index == 2) {
//     for (i = 0; i < 5; i++) {
//       document.getElementById('reasonDropDown' + i).innerText = 'Reason: Picking Up Rubbish';
//     }

//   }else if (index == 3) {
//     for (i = 0; i < 5; i++) {
//       document.getElementById('reasonDropDown' + i).innerText = 'Reason: Nil';
//     }
//   }
// }

function clearAll() {
  clearStudentInformation();
  clearStudents();
  clearCoinInputs();
  clearReasonInputs();
  clearCoinModifications();
  clearReasonModifications()
}

function clearDropDowns() {
  clearStudents();
  clearStudentInformation();
  showAllStudents();
}
