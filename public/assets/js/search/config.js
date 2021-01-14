//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudentRecords = [];
var returnedSearchStudents = [];

var returnedStudentCount = 0;

// Get a snapshot of all students when the page loads and when student data is changed
firebase.database().ref('Users/Students/').once('value', students => {
    var index = 0;

    // Stop array from populating with the same person multiple times
    allStudentRecords = [];

    students.forEach(student => {
        var Name = student.val().Name;
        var FirstName = Name.substring(0, Name.indexOf(' ')).toLowerCase();
        var LastName = Name.substring(Name.indexOf(' ') + 1, Name.length).toLowerCase().replace("'", '').replace("-", '').replace(' ', '');
        var FullName = Name.substring(0, Name.indexOf(' ')) + ' ' + Name.substring(Name.indexOf(' ') + 1, Name.Length);

        allStudentRecords[index] = {FirstName: FirstName, LastName: LastName, Name: FullName, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup};
        index++;
    });

    allStudentRecords.sort(sortArrayByKey('LastName'));
});

function multiStudentDropdown() {
    let index = 0;

    firebase.database().ref('Items/Reasons/').on('value', snapshot => {
        document.getElementById('multiReasonDropdownMenu').innerHTML = '';

        snapshot.forEach(reason => {
            document.getElementById('multiReasonDropdownMenu').innerHTML += `<a class="dropdown-item" id="multiReasonItem${index}" style="cursor: pointer;" onclick="multiStudentDropdownClick(this.id)">${reason.val()}</a>`;
        
            index++;
        });

        document.getElementById('multiReasonDropdownMenu').innerHTML += `<div class="dropdown-divider"></div>`;
        document.getElementById('multiReasonDropdownMenu').innerHTML += `<a class="dropdown-item" id="multiOtherReasonItem" style="cursor: pointer;">Other</a>`;

        document.getElementById('multiOtherReasonItem').addEventListener('click', () => {
            document.getElementById('multiReasonField').style.display = 'block';
            document.getElementById('multiStudentBottom').style.display = "none";
            document.getElementById('multiReasonDropDown').innerText = 'Reason: Other';
        });
    });
}

multiStudentDropdown();

function multiStudentDropdownClick(id) {
    document.getElementById('multiReasonField').style.display = 'none';
    document.getElementById('multiStudentBottom').style.display = 'block';
    document.getElementById('multiReasonDropDown').innerText = 'Reason: ' + document.getElementById(id).innerText;

    selectedReason = document.getElementById(id).innerText;
}

function multiStudentOtherInput(id) {
    let inputField = document.getElementById(id);

    selectedReason = inputField.value;

    if (inputField.value.length > 5) {
        document.getElementById('multiStudentBottom').style.display = "block";
    } else {
        document.getElementById('multiStudentBottom').style.display = "none";
    }
}