//!  ------------------------------------------------------------------------------------------
//!
//!  config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var allStudentRecords = [];
var returnedSearchStudents = [];

var returnedStudentCount = 0;

var temp = [];

// Get a snapshot of all students when the page loads and when student data is changed
firebase.database().ref('Users/Students/').on('value', students => {
    students.forEach(student => {
        var Name = student.val().Name;

        temp.push({FirstName: Name.substring(0, Name.indexOf(' ')), LastName: Name.substring(Name.indexOf(' ') + 1, Name.length), StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup}); 
    });

    // Sort based on last name
    temp.forEach(student => {
        allStudentRecords.push({Name: student.LastName + ' ' + student.FirstName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup});
    });
});