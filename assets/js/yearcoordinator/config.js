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
        var yearGroup = allStudents[allStudents.map(function(e) { return e.StudentNumber; }).indexOf(merits.val().StudentNumber)].YearGroup

        if (yearGroup == userYearGroup || userYearGroup == 'All') {
        allStudents.push({FirstName: firstName, LastName: lastName, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup, TotalPoints: student.val().TotalPoints});
        }
    });


    // Sort array via student last names
    allStudents.sort(sortArrayByKey('LastName'));
});

var studentMerits = [];




firebase.database().ref('Logs/Merits').on('value', meritLogs => {
    var index = 0;
    studentMerits = [];

    meritLogs.forEach(logs => {
        logs.forEach(merits => {
            var Name = merits.val().Name;
            var firstName = Name.substring(0, Name.indexOf(' '));
            var lastName = Name.substring(Name.indexOf(' '), Name.length);
            var yearGroup = allStudents[allStudents.map(function(e) { return e.StudentNumber; }).indexOf(merits.val().StudentNumber)].YearGroup
            
            if (yearGroup == userYearGroup || userYearGroup == 'All') {
            studentMerits[index] = {FirstName: firstName, LastName: lastName, Actioned: merits.val().Actioned, Merit: merits.val().Merit, StudentNumber: merits.val().StudentNumber, MeritID: merits.key};
            }

            index++;
        })
    })

    getMerits();
});