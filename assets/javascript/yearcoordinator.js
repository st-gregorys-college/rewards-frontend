//!  ------------------------------------------------------------------------------------------
//!
//!  yearcoordinator.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

var yearGroupStudents = []
var allYearGroupStudents = []

function getYearGroup(yearGroup) {
    // Get all students
    firebase.database().ref(`Users/Students/`).on('value', snapshot => {
        allYearGroupStudents = snapshot.val()
    })

    // Get specific yearGroup
    firebase.database().ref('Users/Students').orderByChild('YearGroup').equalTo(yearGroup).on('value', snapshot => {
        yearGroupStudents = snapshot.val()
    })
}

var operator = ''

function dataTypeDropdown(itemText) {
    document.getElementById('dataTypeDropdown').innerHTML = `Data Type: <strong>${itemText}</strong>`

    document.getElementById('reason-dropdown').style = 'display: none;'
    document.getElementById('operator-dropdown').style = 'display: block;'
    document.getElementById('valueInput').style = 'display: block'
}

function operatorDropdown(itemText) {
    document.getElementById('operatorDropdown').innerHTML = `Operator: <strong>${itemText}</strong>`
    
    operator = itemText
}

function queryStudents() {
    var inputValue = document.getElementById('valueInput').value
    var queryStudents = []
    var index = 0
    var queryHTML = ''

    if (inputValue != '') {
        if (operator == "Greater than") {
            yearGroupStudents.forEach(student => {
                if (student.Points > inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '))
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length)

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup}
                    index++
                }
            })

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"))

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px; margin: 4px; padding: 6px;"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        } else if (operator == "Less than") {
            yearGroupStudents.forEach(student => {
                if (student.Points < inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '))
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length)

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup}
                    index++
                }
            })

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"))

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px; margin: 4px; padding: 6px;"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        } else if (operator == "Equal to") {
            yearGroupStudents.forEach(student => {
                if (student.Points == inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '))
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length)

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup}
                    index++
                }
            })

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"))

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px; margin: 4px; padding: 6px;"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        }

        document.getElementById('student-query-list').innerHTML = queryHTML
    }
}