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

var stageChartctx = document.getElementById('collectivePointsDistributionChart').getContext('2d');

var stageChart = new Chart(stageChartctx, {
    // The type of chart we want to create
    type: 'line',

    // The data for our dataset
    data: {
        labels: ["Green Stamps", "Positive Merits", "Other"],
        datasets: [{
            label: 'Year 7',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [10, 12, 22]
        },
        {
            label: 'Year 8',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [1, 2, 3]
        },
        {
            label: 'Year 9',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [18, 20, 12]
        },
        {
            label: 'Year 10',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [1, 2, 3]
        },
        {
            label: 'Year 11',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [1, 2, 3]
        },
        {
            label: 'Year 12',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [1, 2, 3]
        }]
    },

    // Configuration options go here
    options: {
        responsive: true,
        maintainAspectRatio: false,
        
        legend: {
            display: false,
        },
        elements: {
            point: {
                backgroundColor: 'rgba(126, 0, 1, 1)'
            }
        },
        scales: {
          xAxes: [{
            gridLines: {
              display: false,
            }
          }],
          yAxes: [{
            display: false,
            gridLines: {
                display:false
            },
            ticks: {
              beginAtZero: true,
              precision:0
            }   
        }]
        },
    }
})

var yearGroupStudents = []

function getYearGroup(yearGroup) {
    if (yearGroup == 'All') {
        // User is an administrator
        firebase.database().ref('Users/Students/').on('value', snapshot => {
            yearGroupStudents = []

            snapshot.forEach(student => {
                yearGroupStudents.push(student.val())
            })
        })
    } else {
        firebase.database().ref('Users/Students/').orderByChild('YearGroup').equalTo(yearGroup).once('value', snapshot => {
            yearGroupStudents = []
            
            snapshot.forEach(student => {
                yearGroupStudents.push(student.val())
            })
        })
    }

    // Show collective points distribution chart
    showElement('collectivePointsDistributionChart')
    hideElement('collectivePointDistribution-Loader')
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