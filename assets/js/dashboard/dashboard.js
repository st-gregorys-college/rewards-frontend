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

//! Just letting you know, i fixed the first issue. It was with your function. You had copied part of it inside the existing function and it messed it up. 
//! Secondly, we are getting those stack errors now. All 334 of them. Not sure what to do from here. I think we need to work on getting the data using queries instead.
//! This is the topten cohort. As soon as that isn't run there are no errors. I'm guessing it is pushing it over the limit, rather than there being a bug in the code, as it's the same as student top 10.
//! Well, i think we just have to fix that then. That would make sense. I think we need to start implementing the queries. Doing it locally is really bad.

//! Apparently it is because we are accessing data from firebase at the same time as writing to it. It shouldn't be happening anywys.

//! Also can you please install the extension 'Live Share Chat.' means we won't have to use comments anymore.


//* -------------------------------------------------------------------------------------------
//* GLOBAL VARIABLES
//* -------------------------------------------------------------------------------------------

// Set global variables
var database = firebase.database()
var localStorage = window.localStorage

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

// TODO: Get this to work correctly.
function getUserYearGroup() {
  //var databaseReference = database.ref('Students/').child(getCurrentUser(false))

  return 12
}

// Write new log to database
function writeDatabaseLog(staff, student, points, time, reason, studentPushRequest, staffPushRequest) {
    studentPushRequest.set({
        Reason: reason,
        Time: time,
        Points: points,
        Staff: staff
    })

    staffPushRequest.set({
        Reason: reason,
        Time: time,
        Points: points,
        Student: student
    })
}

// Update student points
function updatePoints(databaseReference, points) {
    databaseReference.once('value', function(snapshot) {
        var updatedPoints = parseInt(snapshot.child('Points').val(), 10) + parseInt(points)

        databaseReference.update({
            Points: updatedPoints
        }, function(error) {
            if (error == null) {
                document.getElementById('displayModalButton').click() 
            }       
        })
    })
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
    var queryReference = database.ref('Staff/' + getCurrentUser(false))
    var userId = getLocalStorageItem('userId')
    var isAdministrativeUser = false

    // Check user type
    if (user == 'bvetrano' || user == 'pputland' || user == 'rbisset' ||user == 'hmcwilliams' || user == 'itsupport') {
        isAdministrativeUser = true
    }

    // Create database node
    queryReference.update({
        isAdministrator: isAdministrativeUser,
        userId: userId
    })
    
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
    firebase.auth().signOut()
}

// Check authentication level of current user, call functions accordingly
function checkUserAccessLevel() {
    var queryReference = database.ref('Staff/').child(getCurrentUser(false))
    
    if (isUserStudent(getCurrentUser(false))) {
        // Authenticated as student
        isStudent()

    }else{
        // Check if staff member exists in database
        queryReference.once('value', function(snapshot) {            
            if (snapshot.val() == null) {
                // Staff member doesn't exist yet
                addStaff(getCurrentUser(false))

            }else if (snapshot.child('isAdministrator').val() == false) {
                // Authenticated as staff
                console.log('Authenticated as staff')
                isStaff()

            }else if (snapshot.child('isAdministrator').val() == true) {
                // Authenticated as administrator
                console.log('Authenticated as administrator')
                isAdministrator()

            }else{
                //! Guest user - No access rights
                //? Maybe deauthenticate user and present login page or alert

                loadGuestInterface()
            }
        })
      }
    
    // Functions to be called at runtime
    getSchoolTopTen()
    getYearGroupTotals()    
    loadAvatar()
    getDate()
    getCohortTop10()
}

// Load student profile
function isStudent() {
  loadStudentInterface()
  displayUserPoints()
  hideNavBar()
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
}

//* -------------------------------------------------------------------------------------------
//* GLOBAL UI ELEMENTS
//* -------------------------------------------------------------------------------------------

// Display current user points total
function displayUserPoints() {

  //! Try this instead
  //var myUserId = firebase.auth().currentUser.uid;
  // var myUserId = getLocalStorageItem("userId")
  // console.log(myUserId)
  // var topUserPostsRef = firebase.database().ref('user-posts/' + myUserId).orderByChild('starCount');
    
    var studentNumber = localStorage.getItem('userEmail').substring(0, 5)
    var studentReference = firebase.database().ref('Students/').child(studentNumber)

    studentReference.once('value', function(snapshot) {
        var points = snapshot.child('Points').val()
        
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
function hideNavBar() {
    for (i = 0; i < 3; i++) {
        hideElement('adminLink' + i)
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

        qrModal(studentNumber)
        qrWriteToDatabase(studentNumber)
    }
}

// Write student data to modal
function qrModal(studentNumber) {
    
    if (studentNumber != null) {
        var databaseReference = database.ref('Students/').child(studentNumber)

        databaseReference.once('value', function(snapshot) {
            var studentName = snapshot.child('FullName').val()
            var studentYear = snapshot.child('YearGroup').val()
    
            writeToElement('studentYearModal', `Year ${studentYear}`)
            writeToElement('studentNameModal', `${studentName} (${studentNumber})`)
        })
    }
}

// Give points to student
function qrWriteToDatabase(studentNumber) {
    var staff = getCurrentUserName()
    var time = getDate()
    var points = 1

    var databaseReference = database.ref('Students/').child(studentNumber)
    var logStudentReference = database.ref('Logs/Students').child(studentNumber)
    var logStaffReference = database.ref('Logs/Staff/').child(staff)

    var studentPushRequest = logStudentReference.push()
    var staffPushRequest = logStaffReference.push()

    writeDatabaseLog(staff, studentNumber, points, time, studentPushRequest, staffPushRequest)
    updatePoints(databaseReference, points)
}

//* -------------------------------------------------------------------------------------------
//* STUDENT & GUEST INTERFACE
//* -------------------------------------------------------------------------------------------

// TODO: REFACTOR GETSCHOOLTOPTEN()
// Get top ten students in school from database
function getSchoolTopTen() {
  database.ref('Students/').orderByChild('Points').limitToLast(10).on('value', function(snapshot) {
    var schoolTopTenIndex = 10

    snapshot.forEach(function(childSnapshot) {


      document.getElementById(`top10Students-${schoolTopTenIndex}-Name`).innerText = `${schoolTopTenIndex}.  ${childSnapshot.child('Name').val()}`
      document.getElementById(`top10Students-${schoolTopTenIndex}-Year`).innerText = `Year: ${childSnapshot.child('YearGroup').val()}`
      document.getElementById(`top10Students-${schoolTopTenIndex}-Points`).innerText = `Points: ${childSnapshot.child('Points').val()}`

    schoolTopTenIndex --
    })
  })
}

// TODO: Add Junior School
// Year Group Totals
function getYearGroupTotals(){
  var year7Totals = 0
  var year8Totals = 0
  var year9Totals = 0
  var year10Totals = 0
  var year11Totals = 0
  var year12Totals = 0

  var studentQuery = database.ref('Students/');

  studentQuery.once('value', function(snapshot) {
      snapshot.forEach(function(childSnapshot) {

          switch(childSnapshot.child("YearGroup").val()){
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
              //console.log(childSnapshot.child("YearGroup").val())
          }
      });

      //Write to year groups
    document.getElementById("year7Points").innerText = "Year 7: " + year7Totals;
    document.getElementById("year8Points").innerText = "Year 8: " + year8Totals; 
    document.getElementById("year9Points").innerText = "Year 9: " + year9Totals; 
    document.getElementById("year10Points").innerText = "Year 10: " + year10Totals; 
    document.getElementById("year11Points").innerText = "Year 11: " + year11Totals; 
    document.getElementById("year12Points").innerText = "Year 12: " + year12Totals;   
  })
}

// Cohort Top 10
function getCohortTop10() {
  var yearXStudents = []
  database.ref('Students/').orderByChild('YearGroup').equalTo(getUserYearGroup().toString()).on('value', function(snapshot) {
    snapshot.forEach(function(childSnapshot) {
      yearXStudents.push([childSnapshot.child('Points').val(), childSnapshot.child('Name').val()])
    }) 
  })

  yearXStudents.sort((a, b) => a - b);    // Do the sorting here. - This doesn't seem to work.

  //yearXStudents.length = 10     //cut it to top 10 - doesn't work. Just creates 10 empty objects at the front of the array
  //yearXStudents.slice(0,10)                   // Also doesn't work.

  console.log(yearXStudents)

  for(let i = 0; i < 10; i++){
    number = i+1
    document.getElementById(`top10InCohort-${number}-Name`).innerText = i + ". "
    document.getElementById(`top10InCohort-${number}-Points`).innerText = `Points:  ${yearXStudents[0]}`
  }

  
  

  //console.log(yearXStudents)


//! delete under this line


  // var allStudentsInCurrentYear = [];
  // var topTenStudents = [];

  // var studentQuery = database.ref('Students/')

  // // Get points and student numbers for all students
  // studentQuery.once('value', function(snapshot) {
  //     snapshot.forEach(function(childSnapshot) {
  //         if (getUserYearGroup() == childSnapshot.child('YearGroup').val()) {
  //           allStudentsInCurrentYear.push([childSnapshot.child('Points').val().toString() + childSnapshot.child('StudentNumber').val()]);
  //         }
  //     });

  //     // Sort array
  //     allStudentsInCurrentYear.sort((el1, el2) => el1 - el2);
  //     allStudentsInCurrentYear.reverse();

  //     // Get required data to display names, points, year group
  //     for (i = 0; i < 10; i++) {
  //     var appendedString = allStudentsInCurrentYear[i][0];

  //     studentQuery = database.ref('Students/' + appendedString.substring(appendedString.length - 5, appendedString.length))

  //     studentQuery.once('value', function(snapshot) {
  //         topTenStudents.push([snapshot.child('Points').val(), snapshot.child('Name').val()]);
          
  //         for (j = 0; j < 10; j ++) {
  //           var num = j+1
  //           var idElement = "top10StudentsInYear-" + num;
  //           //document.getElementById(idElement).innerText =  num + ". " +  topTenStudents[j][1] + " - Points: " + topTenStudents[j][0]; //! Need to fix
  //         }

  //     });
  //     }
  // });


} // End Cohort Top 10

//! Remove this when getCohortTop10 works
function getCohortTop10Test() {
  //var allStudentsInCurrentYear = [];
  //var topTenStudents = [];

  database.ref()
  var databaseReference = database.ref('Students/')

  databaseReference.once('value', function(snapshot) {
    snapshot.forEach(function(childSnapshot) {
      if (getUserYearGroup() == childSnapshot.child('YearGroup').val()) {
        console.log(childSnapshot.child('Name').val()) 
      }
    })
  })
}

// Load user interface for students
function loadStudentInterface() {
    showElement('studentInterface')
    hideElement('searchInterface')
}

// Load unterface for guests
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
    getDropdownSnapshot('Coins', true)
    getDropdownSnapshot('Reasons', false)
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
                document.getElementById('coinDropDown' + i).innerText = "Coins: +" + item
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
        p3.innerText = 'Coin Modifications:';
        div11.appendChild(p3);

        var div12 = document.createElement('DIV');
        div12.className = 'dropdown';
        div11.appendChild(div12);

        var button2 = document.createElement('BUTTON');
        button2.className = 'btn btn-primary dropdown-toggle';
        button2.type = 'button';
        button2.id = 'coinDropDown' + i;
        button2.setAttribute('data-toggle', 'dropdown');
        button2.innerText = 'Coin Selection';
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
        p4.innerText = 'Reason Modification:';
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

    clearStudents();
  
    if (elementId != 5) {
    clearStudents();
  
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

function searchStudentData() {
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
    var studentNumberQuery = firebase.database().ref('Students/').orderByChild('StudentNumber');
    var studentNameQuery = firebase.database().ref('Students/').orderByChild('FullName');

    // TODO: Check if input is an integer and search for student number (isInteger()))
    // TODO: Change forEach to only retreive top five re`sults instead of getting all records and adding five to the array.
    if (document.getElementById('inputField').value.startsWith('5') || document.getElementById('inputField').value.startsWith('6')) {
      studentNumberQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('StudentNumber').val().toString().startsWith(inputField.value.toString())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('Name').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('Name').val() + ' (' + childSnapshot.child('StudentNumber').val() + ')' + ' Year ' + childSnapshot.child('YearGroup').val() + ' - ' + childSnapshot.child('Points').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }else{
      studentNameQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('Name').val().toLowerCase().includes(inputField.value.toLowerCase())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('Name').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('Name').val() + ' (' + childSnapshot.child('StudentNumber').val() + '/' + childSnapshot.child('YearGroup').val() + ')' + ' - ' + childSnapshot.child('Points').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }
  }
}

//* -------------------------------------------------------------------------------------------
//* SUBMITTING  POINT ADDITION
//* -------------------------------------------------------------------------------------------

// TODO: REFACTOR POINT ADDITION

var coinsModification = 0;

function updateStudentData(id) {
  var database = firebase.database();
  index = id.replace('save', '');
  
  var coinReference = database.ref('Students/').child(studentData[index][1]);
  
  document.getElementById('error-text-save').style = 'display: none;';

  if (document.getElementById('coinDropDown' + index).innerText == 'Coin Selection' || document.getElementById('reasonDropDown' + index).innerText == 'Reason Selection') {
    document.getElementById('error-text-save').style = 'display: block; color: red; margin-bottom: 0px;';
    document.getElementById('error-text-save').innerText = 'Please enter the required information before submitting';
  }else {
    if (document.getElementById('coinDropDown' + index).innerText == 'Other') {
      if (document.getElementById('coinInput' + index).value.length == 0) {
        document.getElementById('error-text-save').style = 'display: block; color: red; margin-bottom: 0px;';
        document.getElementById('error-text-save').innerText = 'Please select a coin modification';
      }else {
        // Coin update database
        coinReference.once('value', function(snapshot) {
          coins = parseInt(snapshot.child('Points').val(), 10) + parseInt(document.getElementById('coinInput' + index).value, 10);
          coinReference.update({'Points': coins});
        });

        coinsModification = parseInt(document.getElementById('coinInput' + index).value, 10);
        
      }
    }else{
      // Coin update database
      coinReference.once('value', function(snapshot) {
        coins = parseInt(snapshot.child('Points').val(), 10) + parseInt(document.getElementById('coinDropDown' + index).innerText.replace('Coins: +', ''), 10);
        coinReference.update({'Points': coins});
      });      

      coinsModification = parseInt(document.getElementById('coinDropDown' + index).innerText.replace('Coins: +', ''), 10);
    }

    if (document.getElementById('reasonDropDown' + index).innerText == 'Other') {
      if (document.getElementById('reasonField' + index).value.length == 0) {
        document.getElementById('error-text-save').style = 'display: block; color: red margin-bottom: 0px';
        document.getElementById('error-text-save').innerText = 'Please enter a reason modification';
      }else {
        reason = document.getElementById('reasonField' + index).value;
        writeIncident();
      }
      
    }else{
      reason = document.getElementById('reasonDropDown' + index).innerText;
      writeIncident();
    }
  }
}

function writeIncident() {
  var reasonReference = database.ref('Logs/').child(studentData[index][1]); 

  // TODO: Replace with a proper function which returns the part of the date requried for this function to operate
  var time = new Date();
  time = time.toString().replace('GMT+1100 (Australian Eastern Daylight Time)', '')

  // TODO: Check to make sure storage contains name, if not, report default teacher id
  var loggedByTeacher = localStorage.getItem('userFirst') + ' ' + localStorage.getItem('userLast');

  var newPushRequest = reasonReference.push();

  newPushRequest.set({
    Reason: reason,
    TimeDate: time,
    RecordedBy: loggedByTeacher,
    CoinModification: coinsModification
  });

  // TODO: Fix the success message
  document.getElementById('error-text-save').style = 'display: block; color: green; margin-bottom: 0px;';
  document.getElementById('error-text-save').innerText = 'Changes made successfully!'; //! This doesnt always show up!
}