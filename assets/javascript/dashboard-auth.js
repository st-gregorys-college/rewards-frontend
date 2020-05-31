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
    notificationPermission()
    changeStageChallengeDropdown()
    enableTotalsButton()
}

function isStaff() {
    loadStaffInterface()
    getStudentFromUrl()
    loadDropdownItems()
    showStaffLink()
}

function isAdministrator() {
    loadAdministratorInterface()
    getStudentFromUrl()
    loadDropdownItems()
    showAdminLink()
    showStaffLink()
}