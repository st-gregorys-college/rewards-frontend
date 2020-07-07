//!  ------------------------------------------------------------------------------------------
//!
//!  load.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var homeroomCode = '';
var yearGroup = '';

const pointsThreshold = 50;

function homeroomButtonClick(homeroomId) {

    // show loader for initial loading
    hideElement('navbar-underline');
    showElement('navbar-loader'); 

    for (var i = 7; i <= 12; i++) {
        if (document.getElementById(`HR${i}-save-changes-button`).getAttribute('disabled') == null) {
            document.getElementById(`HR${i}-save-changes-button`).setAttribute('disabled', "")
            document.getElementById(`HR${i}-save-changes-button`).classList.remove('btn-success');
            document.getElementById(`HR${i}-save-changes-button`).classList.add('btn-secondary');
        }
    }

    const uid = firebase.auth().currentUser.uid;

    var settings = {
        "url": "https://rewards.stgregs.nsw.edu.au/api/v1/homeroom",
        "method": "POST",
        "timeout": 0,
        "headers": {
            "Authorization": `Bearer ${uid}`,
            "Content-Type": "application/json"
        },
        "data": JSON.stringify({
            "code": homeroomId,
            "user": getUser(),
        }),
    };
      
    $.ajax(settings).done(students => {

        // Get initial values
        homeroomCode = homeroomId;
        yearGroup = homeroomId.split('HR')[0];
        
        // Hide all homeroom selectors
        for (i = 7; i <= 12; i++) {
            hideElement(`year${i}-card`);

            if (i != yearGroup) {
                hideElement(`year${i}-homerooms`);
            }
        }

        // Clear students
        writeToElement(`year${yearGroup}-homeroom-students`, '');

        // Show homeroom panel and homeroom code
        writeToElement(`year${yearGroup}-heading`, homeroomCode);
        showElement(`year${yearGroup}-card`);

        var index = 0;

        // Sort students via last name
        students.sort(sortArrayByKey('LastName'));

        students.forEach(student => {
            document.getElementById(`year${yearGroup}-homeroom-students`).innerHTML +=

            `<div class="input-group-prepend student-item">
                <div style="position: relative; padding: 10px;">    
                    <div class="studentName studentNameHover" onclick="loadStudentProfile(this.id)" id="student${index}" studentnumber="${student.StudentNumber}"><strong>${student.LastName + ' ' + student.FirstName}</strong> (${student.StudentNumber}) - ${student.TotalPoints} points</div>
                    <div style="font-size: 12px; cursor: default;"><strong>Last Received: </strong>${student.LastGreenStamp}</div>
                </div>
                <div class="input-group-prepend input-group-sm points-input-group">
                    <button class="btn btn-secondary btn-sm modifier-buttons" style="border-top-right-radius: 0; border-bottom-right-radius: 0; box-shadow: none;" id="decreaseButton${index}" onclick="decreasePoints(this.id)">-</button>
                    <input type="number" class="points-input-field" style="border-radius: 0; height: 30px; outline: none;" disabled value="0" id="pointsInput${index}">
                    <button class="btn btn-primary btn-sm modifier-buttons" style="border-top-left-radius: 0; border-bottom-left-radius: 0; box-shadow: none;" id="increaseButton${index}" onclick="increasePoints(this.id)">+</button>
                </div>
            </div>`

            index++;
        });

         // Hide page loader when students are loaded in
        hideElement('navbar-loader');
    });
}

function cancelHomeroomSearch() {
    var currentUrl = window.location.href;
    window.location.href = currentUrl;
}

function decreasePoints(elementID) {
    var points = document.getElementById('pointsInput' + elementID.replace('decreaseButton', '')).value;

    if (points > 0) {
        document.getElementById('pointsInput' + elementID.replace('decreaseButton', '')).value--;
    }

    if (points == 1) {
        var totalNumberOfGreenStamps = 0;
        // We end up getting the number of elements and because there are 2 extra divs in each div we divide by 3 and then -1 to get 0 index
        var numberOfElements = (document.getElementById(`year${yearGroup}-homeroom-students`).getElementsByTagName('div').length) / 5 - 1;


        while (totalNumberOfGreenStamps == 0 && numberOfElements >= 0) {
            totalNumberOfGreenStamps += parseInt(document.getElementById(`pointsInput${numberOfElements}`).value)
            numberOfElements--
        }

        if (totalNumberOfGreenStamps == 0) {
            if (document.getElementById(`HR${yearGroup}-save-changes-button`).getAttribute('disabled') == null) {
                document.getElementById(`HR${yearGroup}-save-changes-button`).setAttribute('disabled', "")
                document.getElementById(`HR${yearGroup}-save-changes-button`).classList.remove('btn-success');
                document.getElementById(`HR${yearGroup}-save-changes-button`).classList.add('btn-secondary');
            }
        }

        document.getElementById(elementID).classList.remove('btn-primary');
        document.getElementById(elementID).classList.add('btn-secondary');
    }
}

function increasePoints(elementID) {
    var points = document.getElementById('pointsInput' + elementID.replace('increaseButton', '')).value;

    if (points == 0){
        document.getElementById(elementID.replace('in', 'de')).classList.remove('btn-secondary');
        document.getElementById(elementID.replace('in', 'de')).classList.add('btn-primary');
    }

    if (points < pointsThreshold) {
        document.getElementById('pointsInput' + elementID.replace('increaseButton', '')).value++;
    }

    if (document.getElementById(`HR${yearGroup}-save-changes-button`).getAttribute('disabled') != null){
        document.getElementById(`HR${yearGroup}-save-changes-button`).classList.remove('btn-secondary');
        document.getElementById(`HR${yearGroup}-save-changes-button`).classList.add('btn-success');
        document.getElementById(`HR${yearGroup}-save-changes-button`).removeAttribute('disabled')
    }
}

function saveChanges(homeroomStudents) {
    if (isUserStudent(getUser()) == false) {
        var homeroomHtml = [homeroomStudents];
        var numberOfStudents = homeroomHtml[0].childElementCount;
        var studentList = [];

        for (var i = 0; i < numberOfStudents; i++) {
            var studentElement = homeroomHtml[0].childNodes[i];
            var elementID = studentElement.id;

            if (elementID != undefined) {
                var studentNumber =  studentElement.getAttribute('studentnumber');
                var elementIndex = elementID.replace('student', '');
                var pointsValue = document.getElementById('pointsInput' + elementIndex).value;

                studentList[i] = {StudentNumber: studentNumber, Points: pointsValue};
            }
        }

        const currentTime = getDate();
        
        studentList.forEach(element => {
            firebase.database().ref(`Users/Students/${element.StudentNumber}`).once('value', snapshot => {

                // Make sure the user is receiving points
                if (element.Points != 0) {
                    updateGreenStampPoints(element.Points, snapshot.val().StudentNumber);

                    var logData = {
                        Staff: getUser(),
                        Student: snapshot.val().Name,
                        Points: element.Points,
                        Time: currentTime,
                        Reason: 'Green Stamp',
                        StudentNumber: snapshot.val().StudentNumber
                    };

                    writeLog(logData, true);
                }
            });
        });
    
        // Log once for the staff member
        firebase.database().ref(`Logs/Staff/${getUser()}`).push({
            Reason: 'Green Stamps',
            Time: currentTime,
            Points: 'N/A',
            Student: `Homeroom - ${homeroomCode}`,
            StudentNumber: 'N/A',
        });

        writeAuditLog(`Green Stamps logged for ${homeroomCode}`, getUser());
        document.getElementById('saveChangesModalButton').click();
    } else {
        writeAuditLog(`User tried to access saveChanges();`, getUser());
    }
}