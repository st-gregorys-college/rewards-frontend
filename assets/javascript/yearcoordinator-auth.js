//!  ------------------------------------------------------------------------------------------
//!
//!  yearcoordinator-auth.js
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
    } else {
        // Check if staff member exists in database
        firebase.database().ref(`Users/Staff/${getUser()}`).once('value', function(snapshot) {
            if (snapshot.val() == null) {
                // Staff member doesn't exist yet
                addStaff(getUser())

            } else if (snapshot.val().isAdministrator == false) {
                if (snapshot.val().YearCoordinator != null) {
                    isYearCoordinator(snapshot.val().YearCoordinator)
                }

                isStaff()
            } else if (snapshot.val().isAdministrator == true) {
                if (snapshot.val().YearCoordinator != null) {
                    isYearCoordinator(snapshot.val().YearCoordinator)
                }

                isAdministrator()
            } else {
                //! Guest user - No access rights
                logOut()
            }
        })
    }
    
    // Functions to be called at runtime
    loadAvatar()
    getDate()
    displayUserPoints()
}

function isStudent() {
    window.location.href = '../../../'
}

function isStaff() {
    showStaffLink()
}

function isYearCoordinator(yearGroup) {
    if ('administrator') {
        console.log('Administrator user does not have a specific year group')
    } else {
        console.log(yearGroup)
    }
}

function isAdministrator() {
    showAdminLink()
    showStaffLink()
}