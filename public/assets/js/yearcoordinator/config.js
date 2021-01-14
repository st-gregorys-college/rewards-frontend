//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudents = [];
var userYearGroup;

function getStudents() {
    firebase.database().ref('Users/Students/').once('value', students => {

        // Add all students into the array only including necessary data
        students.forEach(student => {
            var firstName = student.val().Name.substring(0, student.val().Name.indexOf(' '));
            var lastName = student.val().Name.substring(student.val().Name.indexOf(' '), student.val().Name.length);

            if (student.val().YearGroup == userYearGroup || userYearGroup == 'All') {
                allStudents.push({FirstName: firstName, LastName: lastName, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup, TotalPoints: student.val().TotalPoints});
            }
        });

        // Sort array via student last names
        allStudents.sort(sortArrayByKey('LastName'));

        // Check if the user is an administrator
        if (userYearGroup == 'All') {
            showElement('cohortLowestDropdown');
            showElement('meritsYearGroupDropdown');
        } else {
            hideElement('cohortLowestDropdown');
            hideElement('meritsYearGroupDropdown');
        }
    });

    getStudentMerits();
}

var studentMerits = [];

function getStudentMerits() {
    firebase.database().ref('Logs/Merits').on('value', meritLogs => {
        studentMerits = [];

        // Clear recent points list before adding elements back in
        writeToElement('lowestPointsList', '');

        meritLogs.forEach(logs => {
            logs.forEach(merits => {
                var Name = merits.val().Name;
                var firstName = Name.substring(0, Name.indexOf(' '));
                var lastName = Name.substring(Name.indexOf(' '), Name.length);
    
                // Get students year group
                var yearStudent = allStudents[allStudents.map(e => { return e.StudentNumber}).indexOf(merits.val().StudentNumber)];

                if (yearStudent != undefined) {
                    if (yearStudent.YearGroup == userYearGroup || userYearGroup == 'All') {
                        studentMerits.push({FirstName: firstName, LastName: lastName, Actioned: merits.val().Actioned, Merit: merits.val().Merit, StudentNumber: merits.val().StudentNumber, MeritID: merits.key, YearGroup: yearStudent.YearGroup});
                    }
                }
            });
        });

        getLowestPoints();
        getMerits();
    });
}