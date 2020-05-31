function runLoad() {
    getPoints()
    getRewards()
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
            csvContent += ["StudentName","Points","StudentNumber","Year","FCM Token","\r\n"]               
        } else if (type == "Staff") {
            csvContent += ["StaffName","isAdministrator","UID","\r\n"]
        } else if (type == "Logs") {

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
