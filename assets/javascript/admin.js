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
            document.getElementById(`pointsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields list-item" onclick="${index}, ${childSnapshot.val()}">${index}. <strong>${childSnapshot.val()}</strong></div>`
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
            document.getElementById(`reasonsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields list-item">${index}. <strong>${childSnapshot.val()}</strong></div>`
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

    if (reason != null) {
        database.ref('/Items/Reasons/').push(reason)
        database.getElementById('reasonsField').value = ""
        showElement('reasons-error')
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

    database.ref(`Users/${type}/`).once('value', function(snapshot) {
        var csvContent = "data:text/csv;charset=utf-8,"
        csvContent += ["StudentName","Points","StudentNumber","Year","FCM Token","\r\n"]
        
        var index = 0
        snapshot.forEach(function(childSnapshot) {
            // Convert objects to an array
            csvContent += (Object.values(childSnapshot.val()) + ",\r\n")
            console.log(Object.keys(snapshot.val()))

            index++
        })

        // Download CSV
        var encodedUri = encodeURI(csvContent);
        var link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "exportedDatabase.csv");
        document.body.appendChild(link); // Required for FF
        link.click();
    })
    
}