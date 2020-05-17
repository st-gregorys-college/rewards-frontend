function loadStaffInterface() {
    loadSearchInterface()
}

function loadAdministratorInterface() {
    loadSearchInterface()
}

function loadSearchInterface() {
    // Load student 
    for (i = 0; i < 5; i ++) {
        document.getElementById(`student-dropdown-${i}`).innerHTML = 

        // HTML Code
        `
        <div class="card collapse collapse-properties" id="studentObject${i}" style="display: block;">
            <div class="card-header studentNameHover" style="height: 46px; padding: 0px; border: none;">
                <div style="float: left; padding: 12px; padding-right: 0;">
                    <div id="studentName${i}" style="font-size: 15px; cursor: pointer;" onclick="showDropDown(this.id.replace('studentName', ''))"></div>
                </div>
                <div class="left-buttons">
                    <button class="student-search-button btn btn-primary btn-sm" id="profileButton${i}" onclick="loadStudentProfile('profileButton${i}')">Profile</button>
                    <button class="student-search-button btn btn-primary btn-sm" style="margin-right: 10px;" id="meritButton${i}" onclick="showStudentMerit('meritButton${i}')">Merit</button>
                </div>
            </div>
            <div class="card-body" id="studentInformation${i}" style="display: none;">
                <p class="card-text" style="margin-bottom: 8px;">Points:</p>
                <div class="dropdown"></div>
                    <button class="btn btn-primary dropdown-toggle" type="button" id="coinDropDown${i}" data-toggle="dropdown">Point Selection</button>
                    <div class="dropdown-menu" id="coinDropdownMenu${i}">
                        
                    </div>
                    <div class="input-properties input-coin" id="coinDisplayInput${i}" style="display: none;">
                        <div class="input-group mb-2">
                            <div class="input-group-prepend">
                                <div class="input-group-text">+</div>
                            </div>
                            <input type="number" class="form-control" id="coinInput${i}" max="50" placeholder="Other..." style="text-align: left; cursor: text;">
                        </div>
                    </div>
                    <div style="padding-top: 15px;">
                        <p class="card-text" style="margin-bottom: 5px;">Reasons:</p>
                        <div>
                            <button class="btn btn-primary dropdown-toggle" type="button" id="reasonDropDown${i}" data-toggle="dropdown">Reason Selection</button>
                            <div class="dropdown-menu" id="reasonDropdownMenu${i}">
                                
                            </div>
                        </div>
                        <input class="form-control input-reason input-properties" type="text" id="reasonField${i}" placeholder="Other..." style="display: none;">
                        <button class="btn btn-success btn-save" id="save${i}" style="margin-top: 15px;" onclick="updateStudentData(this.id.replace('save', ''))">Save</button>
                        <p class="error" id="error-text-save" style="display: none;"></p>
                    </div>
                </div>
            </div>
        `

        // Focus on the search input field
        document.getElementById('inputField').focus()
    }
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
        a.style = 'cursor: pointer;'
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
        a.style = 'cursor: pointer;'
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
        a1.style = 'cursor: pointer'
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
        a1.style = 'cursor: pointer;'
        a1.innerText = 'Other'
        document.getElementById('coinDropdownMenu' + i).appendChild(a1)
        a1.addEventListener('click', function() {
            showCoinInput()
        })
    }
}

function loadStudentProfile(id) {
    var studentNumber = document.getElementById(id).getAttribute('studentnumber')

    firebase.database().ref(`Users/Students/${studentNumber}/`).once('value', function(snapshot) {
        var modalHeader = `${snapshot.val().Name.substring(0, snapshot.val().Name.indexOf(' '))}'s Profile`
        var NameLine = `${snapshot.val().Name} (${snapshot.val().StudentNumber})`
        var Points = `<strong>Points </strong> ${snapshot.val().Points}`
        var Notifications = `<strong>Notifications </strong>${(snapshot.val().fcmToken) ? 'Enabled' : 'Disabled'}`
        var YearGroup = `<strong>Year</strong> ${snapshot.val().YearGroup}`
        var ProfilePicture = (snapshot.val().profileUrl) ? snapshot.val().profileUrl : 'https://img.icons8.com/material-outlined/100/000000/user-male-circle.png'

        writeToElement('profileModalLongTitle', modalHeader)
        writeToElement('profile-yeargroup', YearGroup)
        writeToElement('profile-name', NameLine)
        writeToElement('profile-points', Points)
        writeToElement('profile-notifications', Notifications)
        document.getElementById('profile-picture').setAttribute('src', ProfilePicture)
        document.getElementById('profileModalButton').click()
    })
}

function showStudentMerit(id) {
    var studentNumber = document.getElementById(id).getAttribute('studentnumber')

    firebase.database().ref(`Users/Students/${studentNumber}/`).once('value', function(snapshot) {
        writeToElement('meritModalText', `Award a positive merit to <strong>${snapshot.val().Name}</strong> in <strong>Year ${snapshot.val().YearGroup}</strong>`)

    })
    
    document.getElementById('awardMerit').setAttribute('studentnumber', studentNumber)
    document.getElementById('meritModalButton').click()
}

function awardStudentMerit(id) {
    var studentNumber = document.getElementById(id).getAttribute('studentnumber')
    var comment = document.getElementById('reasonInputField')
    var subject = document.getElementById('subjectInputField')

    firebase.database().ref(`Users/Students/${studentNumber}/`).once('value', snapshot => {
        var firstName = snapshot.val().Name.substring(0, snapshot.val().Name.indexOf(' '))
        
        // Send email
        try {
            Email.send({
                SecureToken : "1de1347d-5eef-4a20-a462-d02f14d25f51",
                To : `${studentNumber}@stgregs.nsw.edu.au`,
                From : "rewards@stgregs.nsw.edu.au",
                Subject : 'Positive Merit Notification',
                Body : `Dear ${firstName},
                </br></br>
                <strong>${getUser().substring(1, getUser().length).toUpperCase()}</strong> has recognised your positive efforts in <strong>${subject.value.toUpperCase()}</strong>.
                </br></br>
                Teachers comment:
                </br>
                ${comment.value}
                </br>
                </br>
                St Greg's Rewards</br>
                <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
            }).then(() => {
                console.log('Email sent!')

                // Create new log
                var databaseReference = database.ref('Users/Students/').child(studentNumber)
                var logStudentReference = database.ref('Logs/Students/').child(studentNumber)
                var logStaffReference = database.ref('Logs/Staff/').child(getUser())

                writeDatabaseLog(getUser(), snapshot.val().Name, 3, getDate(), "Positive Merit", logStudentReference, logStaffReference)
                updatePoints(databaseReference, 3, false)
            })
        } catch (error) {
            alert(error)
            console.log(error)
        }
    })
}