function runLoad() {
    getPoints()
    getRewards()
    getAllStudents()
    getAllStaff()
}

var allStudents = []
var allStaff = []

function getAllStudents() {
    var index = 0
    
    database.ref('Users/Students/').on('value', snapshot => {
        snapshot.forEach(student => {
            allStudents[index] = {Points: student.val().Points, Name: student.val().Name, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup}
            index++
        })
    })
}

function getAllStaff() {
    database.ref('Users/Staff').on('value', snapshot => {
        var adminHTML = ''
        var yearCoHTML = ''
        
        snapshot.forEach(staff => {
            if (staff.val().isAdministrator) {
                adminHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeAdministrator('${staff.key}')"><strong>${staff.key}</strong></div>`
            }

            if (staff.val().YearCoordinator != null || staff.val().YearCoordinator == 'All') {
                yearCoHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeYearCoordinator('${staff.key}')"><strong>${staff.key}</strong> (${(staff.val().YearCoordinator == 'All') ? 'All Year Groups' : `Year ${staff.val().YearCoordinator}`})</div>`
            }
        })
        
        hideElement('administrator-loader')
        hideElement('yearcoordinator-loader')
        document.getElementById('administrator-list').innerHTML = adminHTML
        document.getElementById('yearcoordinator-list').innerHTML = yearCoHTML
    })
}

function getPoints() {
    database.ref('/Items/Points').on('value', function(snapshot) {
        var index = 1

        snapshot.forEach(function(childSnapshot) {
            document.getElementById(`pointsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields list-item" onclick="removePoint(${index}, ${childSnapshot.val()})">${index}. <strong>${childSnapshot.val()}</strong></div>`
            document.getElementById(`pointsList-${index}`).style = 'display: block'

            index++
        })
        
        document.getElementById('points-loader').style = 'display: none'
    })
}

function getRewards() {
    database.ref('/Items/Reasons').on('value', function(snapshot) {
        var index = 1
        var reasonsHTML = ''

        snapshot.forEach(function(childSnapshot) {
            reasonsHTML += `<div class="alert alert-primary points-fields list-item" onclick="removeReason('${childSnapshot.key}')">${index}. <strong>${childSnapshot.val()}</strong></div>`
            index++
        })

        document.getElementById(`reasonsList`).innerHTML = reasonsHTML
        document.getElementById('reasons-loader').style = 'display: none'
    })
}

function addPoints() {
    var point = document.getElementById('pointsField').value

    if (point != null) {
         database.ref('/Items/Points/').push(point)
         document.getElementById('pointsField').value = ""
         showElement('points-error')
    }
}

function addReasons() {
    var reason = document.getElementById('reasonsField').value

    if (reason != "") {
        database.ref('/Items/Reasons/').push(reason)
        document.getElementById('reasonsField').value = ""
        document.getElementById('reasons-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 10px;'
        document.getElementById('reasons-error').innerText = 'Added reason: ' + reason
    } else {
        alert('Please enter a valid reason!')
    }
}

function removeReason(itemIndex) {
    firebase.database().ref(`Items/Reasons/${itemIndex}/`).remove()
}

function updatePositiveMeritValue() {
    var newValue = parseInt(document.getElementById('positiveMeritField').value)

    if (newValue != "") {
        firebase.database().ref('Items/PositiveMerit/').update({
            Value: newValue
        })

        document.getElementById('positive-merit-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 0px;'
        document.getElementById('positive-merit-error').innerText = "Updated positive merit value to: " + newValue
    }
}

function removePoint(itemIndex, itemText) {
    console.log(`Point to remove at ${itemIndex} with content ${itemText}`)
}

// Export database nodes to CSV file
function exportData(type) {
    console.log(`Exporting ${type} data.`)
    var path = `/Users/${type}`

    if (type == "Logs") {  
        path = '/Logs/'
    }

    database.ref(path).once('value', function(snapshot) {
        var csvContent = "data:text/csv;charset=utf-8,"
        var index = 0

        if (type == "Students") {
            csvContent += ["Homeroom","Name","Current Points","Student Number","Total Points", "Year Group", "FCM Token", "Profile Picture", "\r\n"]               
        } else if (type == "Staff") {
            csvContent += ["Staff Name","Administrator", "User ID", "\r\n"]
        }

        // Convert objects to an array
        snapshot.forEach(function(childSnapshot) {
            if (type == "Students") {
                csvContent += (Object.values(childSnapshot.val()) + ",\r\n")
            } else if (type == "Staff") {
                csvContent += (Object.keys(snapshot.val())[index] + "," + Object.values(childSnapshot.val()) + ",\r\n")
            } else if (type == "Logs") {
                var ii = 0
                childSnapshot.forEach(function(users) {
                    // Format:
                    // Space
                    // 63895
                    // Space
                    // Headings
                    // logs

                    // Add space for log data
                    csvContent += (" ,\r\n")

                    // User name
                    csvContent += (Object.keys(childSnapshot.val())[ii] + ",\r\n")

                    // Add space for log data
                    csvContent += (" ,\r\n")

                    // Headings
                    csvContent += ["Points","Reason","Name","Time","\r\n"]    

                    // Enumerate logs
                    users.forEach(function(log) {
                        csvContent += (Object.values(log.val()) + ",\r\n")
                    })
                    ii++
                })
            } 

            index++
        })

        // Download CSV
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${type}_export.csv`);
        document.body.appendChild(link); // Required for FF
        link.click();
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
            allStudents.forEach(student => {
                if (student.Points > inputValue) {
                    console.log(student.Points)
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '))
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length)

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup}
                    index++
                }
            })

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"))

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        } else if (operator == "Less than") {
            allStudents.forEach(student => {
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
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        } else if (operator == "Equal to") {
            allStudents.forEach(student => {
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
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`
            })
        }

        document.getElementById('student-query-list').innerHTML = queryHTML
    }
}

function removeAdministrator(username) {
    if (username != "administrator") {
        firebase.database().ref(`Users/Staff/${username}`).update({
        isAdministrator: false
    })
    } else {
        alert('You cannot remove the local admin from administrator group.')
    }
}

function addAdministrator() {
    var username = document.getElementById('userInputField').value

    if (username != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            isAdministrator: true
        })

        document.getElementById('userInputField').value = ""
    }
}

function removeYearCoordinator(username) {
    if (username != 'administrator') {
        firebase.database().ref(`Users/Staff/${username}/YearCoordinator`).remove()
    } else {
        alert('You cannot remove the local admin the year coordinator group.')
    }    
}

function addYearCoordinator() {
    var username = document.getElementById('yearcoordinatorInputField').value
    var yearGroup = document.getElementById('yearGroupInputField').value

    if (username != '' && yearGroup != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            YearCoordinator: yearGroup
        })
    } 

    document.getElementById('yearcoordinatorInputField').value = ''
    document.getElementById('yearGroupInputField').value = ''
}

function syncProfilePictures() {
    allStudents.forEach(student => {
        var studentNumber = student.StudentNumber

        try {
            firebase.storage().ref(`student-profile-pictures/${studentNumber}.jpg`).getDownloadURL().then(url => {
                console.log(url)
    
                firebase.database().ref(`Users/Students/${studentNumber}/`).update({
                    profileUrl: url
                })
            })
        } catch {
            console.log('Profile picture does not exist!')
        }
    })
}