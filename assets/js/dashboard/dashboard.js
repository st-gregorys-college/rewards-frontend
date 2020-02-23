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
//  ? Github Deployment Wiki: https://verydimm.github.io/GregsCoin/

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

function getDate() {
    var currentDate = new Date().toString().replace(' GMT+1100 (Australian Eastern Daylight Time)', '')
    return currentDate
}

function getCurrentUserName() {
    var firstName = getLocalStorageItem('userFirst')
    var lastName = getLocalStorageItem('userLast')

    return `${firstName} ${lastName}`
}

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

function showElement(elementId) {
    document.getElementById(elementId).style = 'display: block'
}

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
    loadAvatar()
    getDate()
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
    var studentNumber = localStorage.getItem('userEmail').substring(0, 5);
    var studentReference = firebase.database().ref('Students/').child(studentNumber);

    studentReference.once('value', function(snapshot) {
        var points = snapshot.child('Points').val()
        
        writeToElement('userPoints', `Points: ${points}`)
    });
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

// Get top ten students in school from database
function getSchoolTopTen() {
    var queryReference = database.ref('Students/')

}

// Load user interface for students
function loadStudentInterface() {
    showElement('studentInterface')
    hideElement('searchInterface')
}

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

    databaseReference.once('value', function(snapshot) {
        if (isPoints == true) {
            populatePointDropdown(snapshot)
        }else{
            populateReasonDropdown(snapshot)
        }
    })
}

// Get all reason items from snapshot
function populateReasonDropdown(snapshotData) {
    snapshotData.forEach(function(childSnapshot) {
        
    })
}

// Get all point items from snapshot
function populatePointDropdown(snapshotData) {
    snapshotData.forEach(function(childSnapshot) {
        
    })
}

// 
function createReasonDropdownInterface() {

}

// 
function createPointDropdownInterface() {

}

// Create reason interface for other dropdown item and input field
function populateReasonOther() {
    for (i = 0; i < 5; i++) {
        var div0 = document.createElement('DIV');
        div0.className = 'dropdown-divider';
        document.getElementById('reasonDropdownMenu' + i).appendChild(div0);

        var a1 = document.createElement('A');
        a1.className = 'dropdown-item';
        a1.innerText = 'Other';
        document.getElementById('reasonDropdownMenu' + i).appendChild(a1);
        a1.addEventListener('click', function() {
            showReasonInput();
        })
    }
}

// Create point interface for other dropdown item and input field
function populatePointOther() {
    for (i = 0; i < 5; i++) {
        var div = document.createElement('DIV');
        div.className = 'dropdown-divider';
        document.getElementById('coinDropdownMenu' + i).appendChild(div);

        var a1 = document.createElement('A');
        a1.className = 'dropdown-item';
        a1.innerText = 'Other';
        document.getElementById('coinDropdownMenu' + i).appendChild(a1);
        a1.addEventListener('click', function() {
            showCoinInput();
        });
    }
}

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

