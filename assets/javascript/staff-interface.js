function loadStaffInterface() {
    //loadSearchInterface()
}

function loadAdministratorInterface() {
    //loadSearchInterface()
}
function loadDropdownItems() {
    getDropdownSnapshot('Items/Points', true)
    getDropdownSnapshot('Items/Reasons', false)
}

// Get a snapshot of data for both points and reasons
function getDropdownSnapshot(reference, isPoints) {
    var databaseReference = database.ref(`${reference}/`)
    var pointIndex = 0
    var reasonIndex = 0

    databaseReference.once('value', function(snapshot) {
        if (isPoints == true) {
            snapshot.forEach(function(childSnapshot) {
                populatePoints(childSnapshot.val(), pointIndex)
                pointIndex ++
            })

            populatePointOther()
        }else{
            snapshot.forEach(function(childSnapshot) {
                populateReasons(childSnapshot.val(), reasonIndex)
                reasonIndex ++
            })

            populateReasonOther()
        }
    })
}

// TODO: REFACTOR POPULATE REASONS
// Load dropdown with reason items
function populateReasons(item, index) {
    for (count = 0; count < 5; count ++) {
        var a = document.createElement('A')
        a.className = 'dropdown-item'
        a.innerText = item
        a.id = 'reasonItem' + index
        document.getElementById('reasonDropdownMenu' + count).appendChild(a)

        a.addEventListener('click', function() {
            for (i = 0; i < 5; i++) {
                document.getElementById('reasonField' + i).style = 'display: none'
                document.getElementById('reasonDropDown' + i).innerText = "Reason: " + item
            }
        })
    }
}

// TODO: REFACTOR POPULATEPOINTS()
// Load dropdown with point items
function populatePoints(item, index) {
    for (count = 0; count < 5; count ++) {
        var a = document.createElement('A')
        a.className = 'dropdown-item'
        a.innerText = '+' + item
        a.id = 'coinItem' + index
        document.getElementById('coinDropdownMenu' + count).appendChild(a)

        a.addEventListener('click', function() {
            for (i = 0; i < 5; i++) {
                document.getElementById('coinDisplayInput' + i).style = 'display: none'
                document.getElementById('coinDropDown' + i).innerText = "Points: +" + item
            }
        });
    }
}

// TODO: REFACTOR POPULATEREASONOTHER()
// Create reason interface for other dropdown item and input field
function populateReasonOther() {
    for (i = 0; i < 5; i ++) {
        var div0 = document.createElement('DIV')
        div0.className = 'dropdown-divider'
        document.getElementById('reasonDropdownMenu' + i).appendChild(div0)

        var a1 = document.createElement('A')
        a1.className = 'dropdown-item'
        a1.innerText = 'Other'
        document.getElementById('reasonDropdownMenu' + i).appendChild(a1)
        a1.addEventListener('click', function() {
            showReasonInput()
        })
    }
}

// TODO: REFACTOR POPULATEPOINTOTHER()
// Create point interface for other dropdown item and input field
function populatePointOther() {
    for (i = 0; i < 5; i ++) {
        var div = document.createElement('DIV')
        div.className = 'dropdown-divider'
        document.getElementById('coinDropdownMenu' + i).appendChild(div)

        var a1 = document.createElement('A')
        a1.className = 'dropdown-item'
        a1.innerText = 'Other'
        document.getElementById('coinDropdownMenu' + i).appendChild(a1)
        a1.addEventListener('click', function() {
            showCoinInput()
        })
    }
}