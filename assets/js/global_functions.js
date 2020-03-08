//!  ------------------------------------------------------------------------------------------
//!
//!  global_functions.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

//  ? Github Repository: https://github.com/veryDIMM/GregsCoin
//  ? Github Project Board: https://github.com/veryDIMM/GregsCoin/projects/1
//  ? Github Issues: https://github.com/veryDIMM/GregsCoin/issues



// Get data from localstorage item
function getLocalStorageItem(key) {
    return localStorage.getItem(key)
}

// Get the username or email address of the currently authenticated user
function getCurrentUser(displayEmailAddress) {
    if (displayEmailAddress == true) {
        return getLocalStorageItem('userEmail')
    }else{
        return getLocalStorageItem('userEmail').replace('@stgregs.nsw.edu.au', '')
    }
}

// Return if a user is a student
function isUserStudent(user) {
    if (user.startsWith(5) || user.startsWith(6)) {
        return true
    }else{
        return false        
    }
}

// Write text to element innerText
function writeToElement(elementId, elementText) {
    document.getElementById(elementId).innerHTML = elementText
}

// Return current date
function getDate() {
    var currentDate = new Date().toString().replace(' GMT+1100 (Australian Eastern Daylight Time)', '')
    return currentDate
}

// Return first and last name of authenticated user
function getCurrentUserName() {
    var firstName = getLocalStorageItem('userFirst')
    var lastName = getLocalStorageItem('userLast')

    return `${firstName} ${lastName}`
} 


// Deauthenticate user and return to login page
function logOut() { 
    console.log('FLAG')
    
    writeToElement(`exampleModalLongTitle`, `Sign Out`)
    writeToElement(`modalText`, `Are you sure you would like to sign out of your current session?`)
    document.getElementById(`modalOkayButton`).className = 'btn btn-danger'
    showElement(`modalCancelButton`)
    document.getElementById(`modalOkayButton`).setAttribute(`onClick`, `deauthenticate()`)
    writeToElement(`modalOkayButton`, `Sign Out`)
    document.getElementById(`displayModalButton`).click()
  }
  
  function deauthenticate() {
    firebase.auth().signOut()
  }


  
// Show element from hidden state
function showElement(elementId) {
    document.getElementById(elementId).style = 'display: block'
}

// Show element from hidden state
function showElement(elementId) {
    document.getElementById(elementId).style = 'display: block'
}

// Hide element from visible state
function hideElement(elementId) {
    document.getElementById(elementId).style = 'display: none'
}

// https://www.sitepoint.com/sort-an-array-of-objects-in-javascript/
function sortArray(key, order = 'asc') {
    return function innerSort(a, b) {
      if (!a.hasOwnProperty(key) || !b.hasOwnProperty(key)) {
        // property doesn't exist on either object
        return 0;
      }
  
      const varA = (typeof a[key] === 'string')
        ? a[key].toUpperCase() : a[key];
      const varB = (typeof b[key] === 'string')
        ? b[key].toUpperCase() : b[key];
  
      let comparison = 0;
      if (varA > varB) {
        comparison = 1;
      } else if (varA < varB) {
        comparison = -1;
      }
      return (
        (order === 'desc') ? (comparison * -1) : comparison
      );
    };
  }
  
  function cacheStudentData() {
    var index = 0
  
    database.ref('Users/Students/').on('value', function(snapshot) {
      snapshot.forEach(function(childSnapshot) {
        allStudentsData[index] = {Name: childSnapshot.val().Name, StudentNumber: childSnapshot.val().StudentNumber}
  
        index ++
      })
  
      // Sort array in ascending order
      allStudentsData.sort(sortArray("Name"))
    })
  }
  

  // TODO: Get this to work correctly.
function getUserYearGroup() {
    var studentYearGroup
  
    if (isUserStudent(getCurrentUser(false))) {
      database.ref('Users/Students/').child(getCurrentUser(false)).once('value', function(snapshot) {
        studentYearGroup = snapshot.val().YearGroup
      })
    }
  
    return studentYearGroup
  }

  function setUserToken(fcmToken) {
    database.ref('Users/Students/').child(getCurrentUser(false)).update({
      fcmToken: fcmToken
    })
  }
  
  // Write new log to database
  function writeDatabaseLog(staff, student, points, time, reason, studentPushRequest, staffPushRequest) {
      studentPushRequest.push({
          Reason: reason,
          Time: time,
          Points: points,
          Staff: staff
      })
  
      staffPushRequest.push({
          Reason: reason,
          Time: time,
          Points: points,
          Student: student
      })
  }
  
  // Update student points
  function updatePoints(databaseReference, points, isQrRequest) {
      databaseReference.once('value', function(snapshot) {
          var updatedPoints = parseInt(snapshot.child('Points').val(), 10) + parseInt(points)
  
          databaseReference.update({
              Points: updatedPoints
          }, function(error) {
              if (error == null) {
                document.getElementById('displayModalButton').click()
                if (isQrRequest == true) {
                  document.getElementById('modalOkayButton').setAttribute('onclick','refreshPage()')
                } else {
                  document.getElementById('modalOkayButton').setAttribute('onclick','refreshAfterAddingPoints()')
                }
              }
          })
      })
  }
  