//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudents = [];
var userYearGroup;

firebase.database().ref('Users/Students/').on('value', students => {

    // Add all students into the array only including necessary data
    students.forEach(student => {
        var firstName = student.val().Name.substring(0, student.val().Name.indexOf(' '));
        var lastName = student.val().Name.substring(student.val().Name.indexOf(' '), student.val().Name.length);

        allStudents.push({FirstName: firstName, LastName: lastName, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup, TotalPoints: student.val().TotalPoints});
    });


    // Sort array via student last names
    allStudents.sort(sortArrayByKey('LastName'));
});

var studentMerits = [];

firebase.database().ref('Logs/Merits').on('value', meritLogs => {
    meritLogs.forEach(log => {
        
    });
});