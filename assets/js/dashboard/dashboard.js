//!  ------------------------------------------------------------------------------------------
//!
//!  dashboard.js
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

//* -------------------------------------------------------------------------------------------
//* GLOBAL VARIABLES
//* -------------------------------------------------------------------------------------------

// Set global variables
var database = firebase.database()
var localStorage = window.localStorage

var allStudentsData = [];

//* -------------------------------------------------------------------------------------------
//* RETURN & SUB FUNCTIONS
//* -------------------------------------------------------------------------------------------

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

//* -------------------------------------------------------------------------------------------
//* USERS & AUTHENTICATION
//* -------------------------------------------------------------------------------------------

// Create new staff member database node
function addStaff(user) {
    var queryReference = database.ref('Users/Staff/' + getCurrentUser(false).toLowerCase())
    var userId = getLocalStorageItem('userId')

    // Check user type
    if (user == 'bvetrano' || user == 'pputland' || user == 'rbisset' ||user == 'hmcwilliams' || user == 'administrator') {
        // Create database node
        queryReference.update({
          isAdministrator: true,
          userId: userId
      })
    }else{
      // Create database node
      queryReference.update({
        isAdministrator: false,
        userId: userId
      })
    }

     // Rerun as the user was not previously authenticated properly
     checkUserAccessLevel()
}

// Check authentication state of user, redirect user accordingly
firebase.auth().onAuthStateChanged(function(user) {
    if (user == null) {       
        window.location.href = "/pages/login/"
    }
})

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

// Check authentication level of current user, call functions accordingly
function checkUserAccessLevel() {
    var queryReference = database.ref('Users/Staff/').child(getCurrentUser(false))
    
    if (isUserStudent(getCurrentUser(false))) {
      // Authenticated as student
      database.ref('Users/Students/')
    } else {
        // Check if staff member exists in database
        queryReference.once('value', function(snapshot) {
            if (snapshot.val() == null) {
                // Staff member doesn't exist yet
                addStaff(getCurrentUser(false))

            }else if (snapshot.child('isAdministrator').val() == false) {
                // Authenticated as staff
                isStaff()

            }else if (snapshot.child('isAdministrator').val() == true) {
                // Authenticated as administrator
                isAdministrator()

            }else{
                //! Guest user - No access rights
                //? Maybe deauthenticate user and present login page or alert

                loadGuestInterface()
            }
        })
      }
    
    // Functions to be called at runtime
    getYearGroupTotals()
    loadAvatar()
    getDate()
    getRecentPoints()
    cacheStudentData()
    populateTopTen()
}

// Load student profile
function isStudent() {
  loadStudentInterface()
  displayUserPoints()
  notificationPermission()
}

// Load staff profile
function isStaff() {
  loadStaffInterface()
  getStudentFromUrl()
  loadDropdownItems()
}

// Load administrator profile
function isAdministrator() {
  loadAdministratorInterface()
  getStudentFromUrl()
  loadDropdownItems()
  showNavBar()
}

function notificationPermission() {
  messaging.requestPermission().then(function() {
    console.log('User notification persmission granted')
      return messaging.getToken()
  }).then(function(token) {
    console.log(token)
      setUserToken(token)
  }).catch(function(err) {
      console.log('Error Occured: ', err)
  })

  messaging.onMessage(function(payload) {
    showNotificationAlert(payload)
  })
}

function showNotificationAlert(payload) {
  writeToElement(`exampleModalLongTitle`, `You Received Points!`)
  writeToElement(`modalText`, `${payload.notification.body}`)
  showElement(`modalOkayButton`)

  document.getElementById(`displayModalButton`).click()
}

//* -------------------------------------------------------------------------------------------
//* GLOBAL UI ELEMENTS
//* -------------------------------------------------------------------------------------------

// Display current user points total
function displayUserPoints() {
    var studentNumber = getCurrentUser(false)

    database.ref('Users/Students/').child(studentNumber).on('value', function(snapshot) {
        var points = snapshot.val().Points
        
        writeToElement('userPoints', `Points: ${points}`)
    })
}

// Load user initials into avatar
function loadAvatar() {
    var firstInitial = localStorage.getItem('userFirst').charAt(0).toUpperCase()
    var lastInitial = localStorage.getItem('userLast').charAt(0).toUpperCase()

    writeToElement('avatarInitials', firstInitial + lastInitial)
}

// Show hidden administrative navbar items
function showNavBar() {
    for (i = 0; i < 3; i++) {
        showElement('adminLink' + i)
    }
}

//* -------------------------------------------------------------------------------------------
//* QR CODE
//* -------------------------------------------------------------------------------------------

// Return student number from url if query exists
function getStudentFromUrl() {
    var url = window.location.href

    if (url.includes('/?=')) {
        var studentNumber = url.substring(url.length - 5, url.length)

        writeToModal(studentNumber, 1)
        qrWriteToDatabase(studentNumber)
    }
}

// Write student data to modal
function writeToModal(studentNumber, points) {

    var pointsWording = " point has"

    if (points > 1) {
      pointsWording = " points have"
    }

    points = points.toString()
    
    if (studentNumber != null) {
        var databaseReference = database.ref('Users/Students/').child(studentNumber)

        databaseReference.once('value', function(snapshot) {
            var studentName = snapshot.child('Name').val()
            var studentYear = snapshot.child('YearGroup').val()
    
            writeToElement('modalText', `<b>${points}</b> ${pointsWording} been added to <b>${studentName} (${studentNumber})</b> in <b>Year ${studentYear}</b>.`)
        })
    }
}

// Give points to student
function qrWriteToDatabase(studentNumber) {
    var staff = getCurrentUser(false)
    var time = getDate()
    var points = 1
    var reasons = "QR"

    var databaseReference = database.ref('Users/Students/').child(studentNumber)
    var logStudentReference = database.ref('Logs/Students').child(studentNumber)
    var logStaffReference = database.ref('Logs/Staff/').child(staff)

    writeDatabaseLog(staff, studentNumber, points, time, reasons, logStudentReference, logStaffReference)
    updatePoints(databaseReference, points, true)
}

function refreshPage() {
  window.location.href = "/"
}

function refreshAfterAddingPoints() {
  clearAll()
  document.getElementById('inputField').value = ""
}

//* -------------------------------------------------------------------------------------------
//* STUDENT & GUEST INTERFACE
//* -------------------------------------------------------------------------------------------

// TODO: REFACTOR GETSCHOOLTOPTEN()
// Get top ten students in school from database
function getSchoolTopTen() {
  database.ref('Users/Students/').orderByChild('Points').limitToLast(10).on('value', function(snapshot) {
    var index = 10

    hideElement(`topTenPoints-Loader`)
    showElement(`top10InCohortSubheading`)
    showElement(`cohortSelectionDropdown`)
    
    for (i = 1; i < 11; i++) {
      showElement(`top10InCohortUI-${i}`)
    }

    snapshot.forEach(function(childSnapshot) {
      if (childSnapshot.val().Points != 0) {
        document.getElementById(`top10InCohort-${index}-Name`).innerText = `${index}.  ${childSnapshot.child('Name').val()}`
        document.getElementById(`top10InCohort-${index}-Year`).innerText = `Year: ${childSnapshot.child('YearGroup').val()}`
        document.getElementById(`top10InCohort-${index}-Points`).innerText = `Points: ${childSnapshot.child('Points').val()}`
        
        showElement(`top10InCohortUI-${index}`)
        hideElement(`top10InCohortSubheading`)
        showElement(`cohortSelectionDropdown`)
      }

      index --
    })
  })
}

// TODO: Add Junior School
//? Change case statement to something more elegant
// Year Group Totals
function getYearGroupTotals() {
  var studentQuery = database.ref('Users/Students/');

  studentQuery.on('value', function(snapshot) {
    var kindergartenTotals = 0, year1Totals = 0, year2Totals = 0, year3Totals = 0, year4Totals = 0, year5Totals = 0
    ,year6Totals = 0, year7Totals = 0, year8Totals = 0, year9Totals = 0, year10Totals = 0, year11Totals = 0, year12Totals = 0

      snapshot.forEach(function(childSnapshot) {
          switch(childSnapshot.child("YearGroup").val()){
            case "K": 
              kindergartenTotals += childSnapshot.child("Points").val();
              break;
            case "1": 
              year1Totals += childSnapshot.child("Points").val();
              break;
            case "2": 
              year2Totals += childSnapshot.child("Points").val();
              break;
            case "3": 
              year3Totals += childSnapshot.child("Points").val();
              break;
            case "4": 
              year4Totals += childSnapshot.child("Points").val();
              break;
            case "5": 
              year5Totals += childSnapshot.child("Points").val();
              break;
            case "6": 
              year6Totals += childSnapshot.child("Points").val();
              break;a
            case "7": 
              year7Totals += childSnapshot.child("Points").val();
              break;
            case "8": 
              year8Totals += childSnapshot.child("Points").val();
              break;
            case "9":
              year9Totals += childSnapshot.child("Points").val();
              break;
            case "10":
              year10Totals += childSnapshot.child("Points").val();
              break;
            case "11":
              year11Totals += childSnapshot.child("Points").val();
              break;
            case "12":
              year12Totals += childSnapshot.child("Points").val();
              break;
            default:
              console.log(`From Cohort Top Ten Function. Year group of current user is: ${childSnapshot.child("YearGroup").val()}`)
          }
      });

    document.getElementById("kindergartenPoints").innerText = `Kindergarten: ${kindergartenTotals}`;
    document.getElementById("year1Points").innerText = `Year 1: ${year1Totals}`;
    document.getElementById("year2Points").innerText = `Year 2: ${year2Totals}`; 
    document.getElementById("year3Points").innerText = `Year 3: ${year3Totals}`; 
    document.getElementById("year4Points").innerText = `Year 4: ${year4Totals}`; 
    document.getElementById("year5Points").innerText = `Year 5: ${year5Totals}`; 
    document.getElementById("year6Points").innerText = `Year 6: ${year6Totals}`;
    document.getElementById("year7Points").innerText = `Year 7: ${year7Totals}`;
    document.getElementById("year8Points").innerText = `Year 8: ${year8Totals}`; 
    document.getElementById("year9Points").innerText = `Year 9: ${year9Totals}`; 
    document.getElementById("year10Points").innerText = `Year 10: ${year10Totals}`; 
    document.getElementById("year11Points").innerText = `Year 11: ${year11Totals}`; 
    document.getElementById("year12Points").innerText = `Year 12: ${year12Totals}`;
  })
}

// Cohort Top 10
function getCohortTop10() {
  database.ref('Users/Students/').on('value', function(snapshot) {
    var yearXStudents = []
    var index = 0
    var e = document.getElementById('cohortSelection')
    var selectedYearGroup = e.options[e.selectedIndex].value
    
    hideElement(`top10InCohortSubheading`)

    snapshot.forEach(function(childSnapshot) {
      
      if (childSnapshot.val().YearGroup == selectedYearGroup) {
        yearXStudents[index] = {Name: childSnapshot.val().Name, Points: childSnapshot.val().Points, Year: childSnapshot.val().YearGroup} // Add year X students to object
        
        index ++
      }
      yearXStudents.sort(sortArray("Points", "desc")) // Sort array based on student points
    })

    for (i = 1; i < 11; i ++) {
      document.getElementById(`top10InCohort-${i}-Name`).innerText = `${i}.  ${yearXStudents[i-1].Name}`
      document.getElementById(`top10InCohort-${i}-Points`).innerText = `Points: ${yearXStudents[i-1].Points}`
      document.getElementById(`top10InCohort-${i}-Year`).innerText = "" //`Year ${yearXStudents[i-1].Year}`
    }
  })
}

function populateTopTen() {
  var e = document.getElementById('cohortSelection')
  var selectedYearGroup = e.options[e.selectedIndex].value
  
  // Wipe out existing values
  for (i = 1; i < 11; i ++) {
    document.getElementById(`top10InCohort-${i}-Name`).innerText = ""
    document.getElementById(`top10InCohort-${i}-Points`).innerText = ""
    document.getElementById(`top10InCohort-${i}-Year`).innerText = ""
  }

  if (selectedYearGroup == "All") {
    getSchoolTopTen()
  } else {
    getCohortTop10()
  }
}

// TODO: Fix this function, currently doesn't work!
function getRecentPoints() {
  var databaseReference = database.ref(`Logs/Students/${getCurrentUser(false)}`)
  var recentStaffArray = []
  var recentStudentArray = []

  // Change the database reference to the staff one
  if (isUserStudent(getCurrentUser(false)) == false) {
    databaseReference = database.ref(`Logs/Staff/${getCurrentUser(false)}`)
  }

  // Get the data from firebase using the reference above
  databaseReference.limitToLast(10).on('value', function(snapshot) {
    recentStaffArray = []
    recentStudentArray = []
    var index = 1

    hideElement('last10PointsHeadings')

    snapshot.forEach(function(childSnapshot) {
      if (isUserStudent(getCurrentUser(false)) == false) {
        recentStaffArray[index] = {Student: childSnapshot.val().Student, Points: childSnapshot.val().Points, Reason: childSnapshot.val().Reason, Time: `${childSnapshot.val().Time.substring(16,21)} - ${childSnapshot.val().Time.substring(4, 15)}`}
      }else{
        recentStudentArray[index] = {Staff: childSnapshot.val().Staff, Points: childSnapshot.val().Points, Reason: childSnapshot.val().Reason, Time: `${childSnapshot.val().Time.substring(16, 21)} - ${childSnapshot.val().Time.substring(4, 15)}`}
      }
      
      showElement(`last10PointsUI-${index}`)
      index ++
    })

    // Reverse order of array to make sure that the latest record is on top
    recentStudentArray.reverse()
    recentStaffArray.reverse()

    if (isUserStudent(getCurrentUser(false)) == false) {
      // Staff
      console.log('Loading Recent Transactions for Staff')

      // Display elements
      dipslayRecentTransactions(recentStaffArray, false)

    }else{
      // Student
      console.log('Loading Recent Transactions for Student')
      
      // Display elements
      dipslayRecentTransactions(recentStudentArray, true)
    }
  })
}

function dipslayRecentTransactions(recentArray, isStudent) {
  if (recentArray.length < 1) {
    showElement(`last10Points-subHeading`)
    hideElement('last10PointsHeadings')

    writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`)
  }else{
    for (i = 0; i < recentArray.length -1; i++) {
      if (isStudent == true) {
        writeToElement(`last10Points-${i + 1}-RecordedBy`, recentArray[i].Staff)
      }else{
        writeToElement(`last10Points-${i + 1}-RecordedBy`, recentArray[i].Student)
      }
  
      writeToElement(`last10Points-${i + 1}-PointsModification`, recentArray[i].Points)
      writeToElement(`last10Points-${i + 1}-Reason`, recentArray[i].Reason)
      writeToElement(`last10Points-${i + 1}-Time`, recentArray[i].Time)
    }

    showElement(`last10PointsHeadings`)
    hideElement(`last10Points-subHeading`)
  }

  // Hide loading circle
  hideElement('recentPoints-Loader')
  
  // Show 10 elements
  for (i = 1; i < 10; i++) {
    document.getElementById(`last10PointsUI-${i}`).style = 'display: block'
  }
}

// Load user interface for students
function loadStudentInterface() {
    showElement('studentInterface')
    hideElement('searchInterface')
}

// Load interface for guests
function loadGuestInterface() {
    hideElement('searchInterface')
}

//* -------------------------------------------------------------------------------------------
//* STAFF & ADMINISTRATOR INTERFACE
//* -------------------------------------------------------------------------------------------

// Load user interface for staff
function loadStaffInterface() {
    loadSearchInterface()
}

// Load user interface for administrators
function loadAdministratorInterface() {
    loadSearchInterface()
}

//* -------------------------------------------------------------------------------------------
//* SEARCH INTERFACE
//* -------------------------------------------------------------------------------------------

// Get items from database in snapshot
function loadDropdownItems() {
    getDropdownSnapshot('Items/Points', true)
    getDropdownSnapshot('Items/Reasons', false)
}

// Get a snapshot of data for both points and reasons
function getDropdownSnapshot(reference, isPoints) {
    var databaseReference = database.ref(`${reference}/`)
    var pointIndex = 0
    var reasonIndex = 0

    databaseReference.once('value', function(snapshot) {
        if (isPoints == true) {
            snapshot.forEach(function(childSnapshot) {
                populatePoints(childSnapshot.val(), pointIndex)
                pointIndex ++
            })

            populatePointOther()
        }else{
            snapshot.forEach(function(childSnapshot) {
                populateReasons(childSnapshot.val(), reasonIndex)
                reasonIndex ++
            })

            populateReasonOther()
        }
    })
}

// TODO: REFACTOR POPULATE REASONS
// Load dropdown with reason items
function populateReasons(item, index) {
    for (count = 0; count < 5; count ++) {
        var a = document.createElement('A')
        a.className = 'dropdown-item'
        a.innerText = item
        a.id = 'reasonItem' + index
        document.getElementById('reasonDropdownMenu' + count).appendChild(a)

        a.addEventListener('click', function() {
            for (i = 0; i < 5; i++) {
                document.getElementById('reasonField' + i).style = 'display: none'
                document.getElementById('reasonDropDown' + i).innerText = "Reason: " + item
            }
        })
    }
}

// TODO: REFACTOR POPULATEPOINTS()
// Load dropdown with point items
function populatePoints(item, index) {
    for (count = 0; count < 5; count ++) {
        var a = document.createElement('A')
        a.className = 'dropdown-item'
        a.innerText = '+' + item
        a.id = 'coinItem' + index
        document.getElementById('coinDropdownMenu' + count).appendChild(a)

        a.addEventListener('click', function() {
            for (i = 0; i < 5; i++) {
                document.getElementById('coinDisplayInput' + i).style = 'display: none'
                document.getElementById('coinDropDown' + i).innerText = "Points: +" + item
            }
        });
    }
}

// TODO: REFACTOR POPULATEREASONOTHER()
// Create reason interface for other dropdown item and input field
function populateReasonOther() {
    for (i = 0; i < 5; i ++) {
        var div0 = document.createElement('DIV')
        div0.className = 'dropdown-divider'
        document.getElementById('reasonDropdownMenu' + i).appendChild(div0)

        var a1 = document.createElement('A')
        a1.className = 'dropdown-item'
        a1.innerText = 'Other'
        document.getElementById('reasonDropdownMenu' + i).appendChild(a1)
        a1.addEventListener('click', function() {
            showReasonInput()
        })
    }
}

// TODO: REFACTOR POPULATEPOINTOTHER()
// Create point interface for other dropdown item and input field
function populatePointOther() {
    for (i = 0; i < 5; i ++) {
        var div = document.createElement('DIV')
        div.className = 'dropdown-divider'
        document.getElementById('coinDropdownMenu' + i).appendChild(div)

        var a1 = document.createElement('A')
        a1.className = 'dropdown-item'
        a1.innerText = 'Other'
        document.getElementById('coinDropdownMenu' + i).appendChild(a1)
        a1.addEventListener('click', function() {
            showCoinInput()
        })
    }
}

// TODO: REFACTOR LOADSEARCHINTERFACE()
// Load dropdown interface for searching students
function loadSearchInterface() {
    for (i = 0; i < 5; i++) {
        var div9 = document.createElement('DIV');
        div9.className = 'card collapse collapse-properties';
        div9.id = 'studentObject' + i;
        div9.style = 'display: none';
        document.getElementById('cardPanel').appendChild(div9);

        var div10 = document.createElement('DIV');
        div10.className = 'card-header';
        div10.style = 'font-size: 15px;';
        div10.id = 'studentName' + i;
        div9.appendChild(div10);
        div10.addEventListener('click', function() {
          showDropDown(this.id.replace('studentName', ''));
        });

        var div11 = document.createElement('DIV');
        div11.className = 'card-body';
        div11.id = 'studentInformation' + i;
        div11.style = 'display: none';
        div9.appendChild(div11);

        var p3 = document.createElement('P');
        p3.className = 'card-text';
        p3.style = 'margin-bottom: 8px';
        p3.innerText = 'Points:';
        div11.appendChild(p3);

        var div12 = document.createElement('DIV');
        div12.className = 'dropdown';
        div11.appendChild(div12);

        var button2 = document.createElement('BUTTON');
        button2.className = 'btn btn-primary dropdown-toggle';
        button2.type = 'button';
        button2.id = 'coinDropDown' + i;
        button2.setAttribute('data-toggle', 'dropdown');
        button2.innerText = 'Point Selection';
        div11.appendChild(button2);

        // Menu items are appended below
        var div13 = document.createElement('DIV');
        div13.className = 'dropdown-menu';
        div13.id = 'coinDropdownMenu' + i;
        div11.appendChild(div13);

        var div15 = document.createElement('DIV');
        div15.className = 'input-properties';
        div15.id = 'coinDisplayInput' + i;
        div15.style = 'display: none';
        div11.appendChild(div15);

        var div16 = document.createElement('DIV');
        div16.className = 'input-group mb-2';
        div15.appendChild(div16);

        var div17 = document.createElement('DIV');
        div17.className = 'input-group-prepend';
        div16.appendChild(div17);

        var div18 = document.createElement('DIV');
        div18.className = 'input-group-text';
        div18.innerText = '+';
        div17.appendChild(div18);

        var input1 = document.createElement('INPUT');
        input1.type = 'text';
        input1.className = 'form-control';
        input1.id = 'coinInput' + i;
        input1.style = 'boarder-width: 1px; boarder-color: lightgrey; text-align: left; cursor: text;';
        input1.placeholder = 'Other...';
        div16.appendChild(input1);

        var div19 = document.createElement('DIV');
        div19.style = 'padding-top: 15px';
        div11.appendChild(div19);

        var p4 = document.createElement('P');
        p4.style = 'margin-bottom: 5px';
        p4.className = 'card-text';
        p4.innerText = 'Reasons:';
        div19.appendChild(p4);

        var div20 = document.createElement('DIV');
        div20.style = 'dropdown';
        div19.appendChild(div20);

        var button3 = document.createElement('BUTTON');
        button3.className = 'btn btn-primary dropdown-toggle';
        button3.type = 'button';
        button3.id = 'reasonDropDown' + i;
        button3.setAttribute('data-toggle', 'dropdown');
        button3.innerText = 'Reason Selection'
        div20.appendChild(button3);

        var div21 = document.createElement('DIV');
        div21.className = 'dropdown-menu';
        div21.id = 'reasonDropdownMenu' + i;
        div20.appendChild(div21);

        var input2 = document.createElement('INPUT');
        input2.className = 'form-control input-reason input-properties';
        input2.type = 'text';
        input2.id = 'reasonField' + i;
        input2.placeholder = 'Other...';
        input2.style = 'display: none';
        div19.appendChild(input2);

        var button4 = document.createElement('BUTTON');
        button4.className = 'btn btn-success btn-save';
        button4.style = 'margin-top: 15px';
        button4.id = 'save' + i;
        button4.innerText = 'Save';
        div19.appendChild(button4);
        button4.addEventListener('click', function() {
          updateStudentData(this.id.replace('save', ''));
        })

        var p5 = document.createElement('P');
        p5.className = 'error';
        p5.id = 'error-text-save';
        p5.innerText = 'Undefined Error';
        div19.appendChild(p5);
    }
}

//* -------------------------------------------------------------------------------------------
//* INTERFACE EVENTS
//* -------------------------------------------------------------------------------------------

// TODO: REFACTOR INTERFACE EVENTS
function showDropDown(elementId) {
  
    clearStudents();//? Why is these here twice?
  
    if (elementId != 5) {
      document.getElementById('studentInformation' + elementId).style = 'display: block';
      document.getElementById('studentObject' + elementId).style = 'display: block';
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
      document.getElementById('coinDropDown' + i).innerText = 'Point Selection';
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

//* -------------------------------------------------------------------------------------------
//* STUDENT SEARCH
//* -------------------------------------------------------------------------------------------

// TODO: REFACTOR STUDENT SEARCH
var studentData = [];
var studentCount = [];

function searchStudentDataTest() {
  var index = 0;
  
  studentData = [];
  studentCount = [];

  clearAll();
  document.getElementById('error-text-search').style = "display: none";
  document.getElementById('error-text-search').innerText = "";

  document.getElementById('error-text-save').style = 'display: none';
  document.getElementById('error-text-save').innerText = '';
  
  if (document.getElementById('inputField').value.length == 0) {
    document.getElementById('error-text-search').style = "display:block; margin-bottom: 0px;";
    document.getElementById('error-text-search').innerText = "Please enter a correct search query.";
  }else{
    var studentNumberQuery = firebase.database().ref('Users/Students/')
    var studentNameQuery = firebase.database().ref('Users/Students/')

    // TODO: Check if input is an integer and search for student number (isInteger()))
    // TODO: Change forEach to only retreive top five results instead of getting all records and adding five to the array.
    if (document.getElementById('inputField').value.startsWith('5') || document.getElementById('inputField').value.startsWith('6')) {
      studentNumberQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('StudentNumber').val().toString().startsWith(inputField.value.toString())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('Name').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('Name').val() + ' (' + childSnapshot.child('StudentNumber').val() + ')' + ' Year ' + childSnapshot.child('YearGroup').val() + ' - ' + childSnapshot.child('Points').val() + ' points';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }else{
      studentNameQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.val().Name.toLowerCase().includes(inputField.value.toLowerCase())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('Name').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('Name').val() + ' (' + childSnapshot.child('StudentNumber').val() + '/' + childSnapshot.child('YearGroup').val() + ')' + ' - ' + childSnapshot.child('Points').val() + ' points';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }
  }
}

// TODO: Work on this functionality
function searchStudentData() {
  if (studentNameSearch(document.getElementById('inputField').value) == true) {
    // Student Name
    searchName(document.getElementById('inputField').value)
  }else{
    // Student Number
    searchStudentNumber(document.getElementById('inputField').value)
  }
}

function studentNameSearch(searchValue) {
  if (searchValue.toLowerCase().includes('5') || searchValue.toLowerCase().includes('6')) {
    // Student Number
    return false
  }else{
    // Student Name
    return true
  }
}

function searchName(searchValue) {
  for (i = 0; i < allStudentsData.length; i++) {
    if (allStudentsData[i].Name.toLowerCase().includes(searchValue.toLowerCase())) {    
      if (i < 5) {
        console.log(searchValue)
        console.log(allStudentsData[i].Name)
      }
    }
  }  
}

function searchStudentNumber(searchValue) {

}

function displayStudentDropdown() {

}

//* -------------------------------------------------------------------------------------------
//* SUBMITTING POINT ADDITION
//* -------------------------------------------------------------------------------------------

// TODO: Add data validation

function updateStudentData(elementId) {
  var studentNumber = studentData[elementId][1]
  var studentName = studentData[elementId][0]
  var staff = getCurrentUser(false)  
  var time = getDate()
  var points = 0
  var reason = ''

  var databaseReference = database.ref('Users/Students/').child(studentNumber)
  var logStudentReference = database.ref('Logs/Students').child(studentNumber)
  var logStaffReference = database.ref('Logs/Staff/').child(staff)

  // Determine where to get the point input from
  if (document.getElementById(`coinDropDown${elementId}`).innerText == 'Other') {
    // Custom point input
    points = document.getElementById(`coinInput${elementId}`).value
  }else {
    // Dropdown point input
    points = document.getElementById('coinDropDown' + elementId).innerText.replace('Points: +', '')
  }

  // Determine where to get the reason input from
  if (document.getElementById(`reasonDropDown${elementId}`).innerText == 'Other') {
    reason = document.getElementById(`reasonField${elementId}`).value
  }else{
    reason = document.getElementById(`reasonDropDown${elementId}`).innerText.replace('Reason: ', '')
  }

  writeDatabaseLog(staff, studentName, points, time, reason, logStudentReference, logStaffReference)
  writeToModal(studentNumber, points)
  updatePoints(databaseReference, points, false)
}