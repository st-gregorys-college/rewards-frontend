function runLoad() {
    getPoints()
    getRewards()
}

function clearLists() {
    for (i = 1; i < 15; i++) {
        document.getElementById(`pointsList-${i}`).style = 'display: none'
        document.getElementById(`reasonsList-${i}`).style = 'display: none'
    }
}

function getPoints() {
    clearLists()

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
    clearLists()

    database.ref('/Items/Reasons').on('value', function(snapshot) {
        var index = 1

        snapshot.forEach(function(childSnapshot) {
            document.getElementById(`reasonsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields list-item" onclick="removePoint(${index}, '${childSnapshot.val()}')">${index}. <strong>${childSnapshot.val()}</strong></div>`
            document.getElementById(`reasonsList-${index}`).style = 'display: block'

            index++
        })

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
        database.getElementById('reasonsField').value = ""
        showElement('reasons-error')
    } else {
        alert('Please enter a valid reason!')
    }
}

function removeReason(itemIndex, itemText) {
    console.log(`Reason to remove at ${itemIndex} with content ${itemText}`)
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
