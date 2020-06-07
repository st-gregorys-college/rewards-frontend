//!  ------------------------------------------------------------------------------------------
//!
//!  dashboard-auth.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function checkUserAccessLevel() {
    resizePanels()
    
    if (isUserStudent(getUser())) {
      isStudent()
      console.log('Authenticated as Student')
    } else {
        // Check if staff member exists in database
        firebase.database().ref(`Users/Staff/${getUser()}`).on('value', user => {
            if (user.val() == null) {
                // Staff member doesn't exist yet
                addStaff(getUser())
            } else if (user.val().isAdministrator == false) {
                if (user.val().YearCoordinator != null) {
                    isYearCoordinator(user.val().YearCoordinator)
                } else {
                    hideElement('yearcoordinator-link')
                }

                console.log('Authenticated as Staff')
                isStaff()

            } else if (user.val().isAdministrator == true) {
                isAdministrator()
                console.log('Authenticated as Administrator')

            } else {
                //! Guest user - No access rights
                logOut()
            }
        })
    }
    
    // Function called at runtime for all users
    loadAvatar()
    getDate()
    getRecentPoints()
    cacheStudentData()
    displayUserPoints()
    populateTopTen()
    getYearGroupTotals()
    stageChallenge()
}

function isStudent() {
    loadStudentInterface()
    changeStageChallengeDropdown()
    enableTotalsButton()
    enableNotifications()
}

function isStaff() {
    loadStaffInterface()
    getStudentFromUrl(window.location.href)
    loadDropdownItems()
    showStaffLink()
}

function isAdministrator() {
    loadAdministratorInterface()
    getStudentFromUrl(window.location.href)
    loadDropdownItems()
    showAdminLink()
    showStaffLink()
}

function isYearCoordinator() {
    showElement('yearcoordinator-link')
}

function onLoad() {
    if (isUserStudent(getUser()) == false) {
        for (i = 1; i < 11; i++) {
        document.getElementById(`loadRecentPoints-${i}`).innerHTML =

        // HTML Code
        `
        <div id="last10PointsUI-${i}">
            <div id="last10Points-${i}" class="topTen row">
                <div id="last10Points-${i}-RecordedBy" class="col-3 truncate studentNameHover" onClick="loadStudentProfile('last10Points-${i}-RecordedBy')"></div>
                <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
            </>
        </div>
        `

        document.getElementById(`loadTopTen-${i}`).innerHTML =

        // HTML Code
        `
        <div id="top10InCohortUI-${i}">
            <div id="top10InCohort-${i}" class="topTen row"> 
                <div id="top10InCohort-${i}-Name" class="col-6 truncate studentNameHover" onClick="loadStudentProfile('top10InCohort-${i}-Name')"></div>
                <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
            </div>
        </div>
        `
        }
    } else {
        for (i = 1; i < 11; i++) {
        document.getElementById(`loadRecentPoints-${i}`).innerHTML =

        // HTML Code
        `
        <div id="last10PointsUI-${i}">
            <div id="last10Points-${i}" class="topTen row">
                <div id="last10Points-${i}-RecordedBy" class="col-3 truncate"></div>
                <div id="last10Points-${i}-Reason" class="col-5 truncate"></div>
                <div id="last10Points-${i}-Time" class="col-4 truncate"></div>
            </>
        </div>
        `

        document.getElementById(`loadTopTen-${i}`).innerHTML =

        // HTML Code
        `
        <div id="top10InCohortUI-${i}">
            <div id="top10InCohort-${i}" class="topTen row"> 
                <div id="top10InCohort-${i}-Name" class="col-6 truncate"></div>
                <div id="top10InCohort-${i}-Points" class="col-3 truncate"></div>
                <div id="top10InCohort-${i}-Year" class="col-3 truncate"></div>
            </div>
        </div>
        `
        }
    }

    checkUserAccessLevel()
}

function resizePanels() {
    var windowWidth = document.documentElement.clientWidth

    if (windowWidth <= 450) {
        showElement('qr-reader')
        document.getElementById('search-title').innerText = 'QR Scan'
        document.getElementById('search-description').innerText = 'Scan the QR code located on the back of a students ID card.'
        document.getElementById('search-input').style = "display: none;"
        document.getElementById('qrcode-Loader').style = "display: block; margin-top: 0px;"

        // If user is not a student (must be staff or administrator)
        if (isUserStudent(getUser()) == false) {
            qrCodeScanner()
        }
    } else {
        hideElement('qr-reader')
        document.getElementById('search-title').innerText = 'Search'
        document.getElementById('search-description').innerText = 'Search for a student using their first name, last name or student number.'
        document.getElementById('search-input').style = "display: block;"
        hideElement('qrcode-Loader')
    }
}