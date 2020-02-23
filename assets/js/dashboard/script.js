//
//  script.js
//  St Gregory's College Rewards Web Application
//
//  Developed by Cooper Beltrami and Robert Bisset
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//
//  This source code is licenced between Cooper Beltrami and St Gregory's College
//

//* ------------------------------------
//* GLOBAL VARIABLES
//* ------------------------------------

var localStorage = window.localStorage;
var database = firebase.database();

//* ------------------------------------
//* AUTHENTICATION
//* ------------------------------------

firebase.auth().onAuthStateChanged(function(user) {
  if (user == null) {
    // Redirect user to login page
    window.location.href = "/pages/login/";
  }
});

function logOut() {
    firebase.auth().signOut();
}

// TODO: Move most of the code from this function to the login page to cut down on long page loading
function checkUserAccessLevel() {
  var user = localStorage.getItem('userEmail').replace('@stgregs.nsw.edu.au', '');
  var staffQuery = firebase.database().ref('Staff/').child(user);
  
  // Check if it is a staff member or not
  if (user.startsWith(5) || user.startsWith(6)) {
    // Student
    console.log('Authenticated as Student');
    isStudent();
  }else{
    // Check if staff member exists in database
    staffQuery.once('value', function(snapshot) {
      if (snapshot.val() == null) {
        console.log('Staff member does not exist... Creating one now!');
        addStaff(user, staffQuery);
      }else if (snapshot.child('isAdministrator').val() == false) {
        console.log('Authenticated as Staff');
        isStaff();
      }else if (snapshot.child('isAdministrator').val() == true) {
        console.log('Authenticated as Administrator');
        isAdministrator();
      }else{
        // ! GUEST USER - NO AUTHENTICATION RIGHTS
        // ? Maybe deauthenticate user and present login page or alert to see system administrator
      }
    });
  }

  // All function which need to be called at runtime
  onLoad();
}

function onLoad() {
  loadAvatar();
  getTopTenInSchool();
}

function getUser(displayEmailAddress) {
  if (displayEmailAddress == true) {
    return localStorage.getItem('userEmail');
  }else{
    return localStorage.getItem('userEmail').replace('@stgregs.nsw.edu.au', '');
  }
}

function addStaff(user, query) {
  var userId = localStorage.getItem('userId');
  var userType = 'Micrososft OAuth';
  var isAdministrativeUser = false;
  console.log("Creating Staff Database Entry");

  // Check if local user
  if (user == 'itsupport') {
    userType = "Local Administrator";
  }

  if (user == 'bvetrano' || user == 'pputland' || user == 'rbisset' || user == 'hmcwilliams' || user == 'itsupport') {
    isAdministrativeUser = true;
  }

  query.update({
    isAdministrator: isAdministrativeUser,
    userAuthenticationType: userType,
    firebaseUserId: userId
  });

  console.log('User successfully created!');

  // Rerun checkUserAccessLevel() as the user was not previously authenticated properly as they were not in the database
  checkUserAccessLevel();
}

function isStaff() {
  console.log('Function isStaff() Called');

  loadPrivilegedInterface();
  getUrlQuery();
  getReasons();
  getCoins();
}

function isAdministrator() {
  console.log('Function isAdministrator() Called');

  document.getElementById('privilegedInterface').style = "display: block";

  loadPrivilegedInterface();
  getUrlQuery();
  showNavBar();
  getReasons();
  getCoins();
}

function isStudent() {
  console.log('Function isStudent() Called');

  document.getElementById('studentInterface').style = "display: block";
  updateUserPoints();
}

function showNavBar() {
    for (i = 0; i < 3; i++) {
        document.getElementById('adminLink' + i).style = "display: block"; 
    }
}

function loadAvatar() {
  document.getElementById('avatarInitials').innerText = localStorage.getItem('userFirst').charAt(0).toUpperCase() + localStorage.getItem('userLast').charAt(0).toUpperCase();
}

//  ------------------------------------
//  STUDENT INTERFACE
//  ------------------------------------

function getTopTenInSchool() {
  var topTen = [];
  var topTenStudents = [];

  var studentQuery = firebase.database().ref('Students/');

  // Get coin and student numbers for all students
  studentQuery.once('value', function(snapshot) {
    snapshot.forEach(function(childSnapshot) {
      topTen.push([childSnapshot.child('Coins').val() + childSnapshot.child('StudentNumber').val()]);
    });

    // Sort array
    topTen.sort((el1, el2) => el1 - el2);
    topTen.reverse();

    // Get required data to display names, points, year group
    for (i = 0; i < 10; i++) {
      var appendedString = topTen[i][0];

      studentQuery.child(appendedString.substring(appendedString.length - 5, appendedString.length)).once('value', function(snapshot) {
        topTenStudents.push([snapshot.child('StudentNumber').val(), snapshot.child('Coins').val(), snapshot.child('FullName').val(), snapshot.child('YearGroup').val()]);
        
        if (topTenStudents.length == 10) {
          for (j = 0; j < 10; j ++) {
            var num = parseInt(j+1)
            var nameElement = "top10Students-" + num + "-Name";
            var yearElement = "top10Students-" + num + "-Year";
            var pointsElement = "top10Students-" + num + "-Points";
            ////console.log(topTenStudents[j][0], "Points: " + topTenStudents[j][1], topTenStudents[j][2], "Year Group: " + topTenStudents[j][3]);
            document.getElementById(nameElement).innerText =  num + ". " +  topTenStudents[j][2];
            document.getElementById(yearElement).innerText = "Year " + topTenStudents[j][3];
            document.getElementById(pointsElement).innerText =+  topTenStudents[j][1] + " points";

          }
        }
      });
    }
  });
}

//  ------------------------------------
//  URL QUERY
//  ------------------------------------

var currentQrNumber;

function getUrlQuery() {
  var url = window.location.href;

  if (url.includes('/?=')) {
    currentQrNumber = url.substring(url.length - 5, url.length);

    studentQuery(currentQrNumber);       
  }
}

function studentQuery(studentNumber) {
  var studentNumQuery = firebase.database().ref('Students/').child(studentNumber);

  studentNumQuery.once('value', function(snapshot) {
    var studentName = snapshot.child('FullName').val();
    var studentYear = snapshot.child('YearGroup').val();

    document.getElementById('studentYearModal').innerText =  'Year ' + studentYear;
    document.getElementById('studentNameModal').innerText =  studentName + ' (' + currentQrNumber + ')';
    
    acceptQr();    
  })
}

function writeDatabaseLog(var1,var2,var3) {
  var1.set({
    Reason: 'QR Search',
    TimeDate: var2,
    RecordedBy: var3
  });
}

function updateUserPoints(){
  var studentNumber = localStorage.getItem('userEmail').substring(0, 5);
  var studentRef = firebase.database().ref('Students/').child(studentNumber);

  studentRef.once('value', function(snapshot) {
    document.getElementById('usersPoints').innerText = "Points: " + snapshot.child('Coins').val();
  });
}

function acceptQr() {
  var studentNumQuery = firebase.database().ref('Students/').child(currentQrNumber);
  var logQuery = firebase.database().ref('Logs/').child(currentQrNumber);
    
  // TODO: Replace with a proper function which returns the part of the date requried for this function to operate
  var time = (new Date()).toString().replace(' GMT+1100 (Australian Eastern Daylight Time)', '');
  //time = time.toString().replace(' GMT+1100 (Australian Eastern Daylight Time)', '')

  // TODO: Check to make sure storage contains name, if not, report default teacher id
  var loggedByTeacher = localStorage.getItem('userFirst') + ' ' + localStorage.getItem('userLast');

  var newPushRequest = logQuery.push();

  writeDatabaseLog(newPushRequest, time, loggedByTeacher);


  studentNumQuery.once('value', function(snapshot) {
    var coins = parseInt(snapshot.child('Coins').val(), 10) + 1;
    studentNumQuery.update(
      {
        'Coins': coins
      }, function(error) {
        if (error) {
          // Error, failed to write data
          alert(error.message)
        }else{
          // Successfully saved, refeshing page to remove page query
          document.getElementById('displayModalButton').click();
        }
      }
    );
  })  
}

function refreshPage() {
  window.location.href = '/';
}

//  ------------------------------------
//  INTERFACE
//  ------------------------------------

function loadPrivilegedInterface() {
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

//  ------------------------------------
//  EVENTS
//  ------------------------------------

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
  
//  ------------------------------------
//  REASON DROPDOWN
//  ------------------------------------

var reasonQuery = firebase.database().ref('Reasons/');

function getReasons() {
    var reasonData = [];
    var index = 0;

    // Get reason from database
    reasonQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            reasonData.push(childSnapshot.val());
            index++;
        });

        // Load Reasons into Dropdown
        populateReasonDropdown(reasonData, index);
    });
}

function populateReasonDropdown(reasonData, index) {
    for (studentIndex = 0; studentIndex < 5; studentIndex++) {
        for (i = 0; i < index; i++) {
            var a = document.createElement('A');
            a.className = 'dropdown-item';
            a.innerText = reasonData[i];
            a.id = 'reasonItem' + i;
            document.getElementById('reasonDropdownMenu' + studentIndex).appendChild(a);
            a.addEventListener('click', function() {
                for (i = 0; i < 5; i++) {
                    document.getElementById('reasonField' + i).style = 'display: none';
                    document.getElementById('reasonDropDown' + i).innerText = "Reason: " + reasonData[this.id.replace('reasonItem', '')];
                }
            })
        }
    }
    populateOtherReasons();
}

function populateOtherReasons() {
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

//  ------------------------------------
//  REASON INPUT
//  ------------------------------------

var reasonQuery = firebase.database().ref('Reasons/');

function postReason() {
    document.getElementById('incorrect-input-error').style = 'display: none';

    if (document.getElementById('reasonItemInput').value == '') {
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: red;';
        document.getElementById('incorrect-input-error').innerText = 'Please enter a reason input';
    }else{
        reasonQuery.push(document.getElementById('reasonItemInput').value);
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: green;';
        document.getElementById('incorrect-input-error').innerText = 'Successfully added a new reason item';
        document.getElementById('reasonItemInput').value = '';
    }
}

//  ------------------------------------
//  COIN DROPDOWN
//  ------------------------------------

var coinQuery = firebase.database().ref('Coins/');

function getCoins() {
    var coinData = [];
    var index = 0;

    coinQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            coinData.push(childSnapshot.val());
            index++;
        });

        // Load coins into dropdown
        populateCoinDropdown(coinData, index);
    });
}

function populateCoinDropdown(coinData, index) {
    for (studentIndex = 0; studentIndex < 5; studentIndex++) {
        for (i = 0; i < index; i++) {
            var a = document.createElement('A');
            a.className = 'dropdown-item';
            a.innerText = '+' + coinData[i];
            a.id = 'coinItem' + i;
            document.getElementById('coinDropdownMenu' + studentIndex).appendChild(a);
            a.addEventListener('click', function() {
                for (i = 0; i < 5; i++) {
                    document.getElementById('coinDisplayInput' + i).style = 'display: none';
                document.getElementById('coinDropDown' + i).innerText = "Coins: +" + coinData[this.id.replace('coinItem', '')];
                }
            });
        }
    }
    populateOtherCoins();
}

function populateOtherCoins() {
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

//  ------------------------------------
//  COIN INPUT
//  ------------------------------------

var coinQuery = firebase.database().ref('Coins');

function postCoin() {
    document.getElementById('incorrect-input-error').style = 'display: none';

    if (document.getElementById('coinItemInput').value == '') {
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: red;';
        document.getElementById('incorrect-input-error').innerText = 'Please enter a coin input';
    }else{
        coinQuery.push(document.getElementById('coinItemInput').value);
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: green;';
        document.getElementById('incorrect-input-error').innerText = 'Successfully added a new coin item';
        document.getElementById('coinItemInput').value = '';
    }
}

//  ------------------------------------
//  QR SCAN
//  ------------------------------------

function openQRCamera(node) {
    var reader = new FileReader();
    reader.onload = function() {
      node.value = "";
      qrcode.callback = function(res) {
        if(res instanceof Error) {
          alert("No QR code found. Please make sure the QR code is within the camera's frame and try again.");
        } else {
          console.log(res);
        }
      };
      qrcode.decode(reader.result);      
    };
    reader.readAsDataURL(node.files[0]);
}

//  ------------------------------------
//  SEARCH
//  ------------------------------------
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
              studentData.push([childSnapshot.child('FullName').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('FullName').val() + ' (' + childSnapshot.child('StudentNumber').val() + ')' + ' Year ' + childSnapshot.child('YearGroup').val() + ' - ' + childSnapshot.child('Coins').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }else{
      studentNameQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
          if (childSnapshot.child('FullName').val().toLowerCase().includes(inputField.value.toLowerCase())) {
            if (index < 5) {
              studentData.push([childSnapshot.child('FullName').val(), childSnapshot.child('StudentNumber').val(), childSnapshot.child('YearGroup').val()]);
              studentCount[index] = 'Student';
              document.getElementById('studentName' + index).innerText = childSnapshot.child('FullName').val() + ' (' + childSnapshot.child('StudentNumber').val() + '/' + childSnapshot.child('YearGroup').val() + ')' + ' - ' + childSnapshot.child('Coins').val() + ' coins';
              document.getElementById('studentObject' + index).style = 'display: block';

              index++;
            }
          }
        })
      })
    }
  }
}

//  ------------------------------------
//  UPDATE
//  ------------------------------------

// function validateStudentData(id) {
//   // Update coins reference data
//   updateStudentData(id);
// }


// function updateStudentData(id) {
//   updateCoins(10);
// }

// function updateCoins(amount) {
//   var coins = 0;

//   // Reference using student number
//   var coinQuery = database.ref('Students/').child(studentData[id][1]);

//   coinQuery.once('value', function(snapshot) {
//     console.log(snapshot.val());
//   })
// }

// function updateReasons(reason) {

// }

// function writeNewLog(reason, loggedby) {
  
// }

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
          coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinInput' + index).value, 10);
          coinReference.update({'Coins': coins});
        });

        coinsModification = parseInt(document.getElementById('coinInput' + index).value, 10);
        
      }
    }else{
      // Coin update database
      coinReference.once('value', function(snapshot) {
        coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinDropDown' + index).innerText.replace('Coins: +', ''), 10);
        coinReference.update({'Coins': coins});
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

  document.getElementById('error-text-save').style = 'display: block; color: green; margin-bottom: 0px;';
  document.getElementById('error-text-save').innerText = 'Changes made successfully!';
}