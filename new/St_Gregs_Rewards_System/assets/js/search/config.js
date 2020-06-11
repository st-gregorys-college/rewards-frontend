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