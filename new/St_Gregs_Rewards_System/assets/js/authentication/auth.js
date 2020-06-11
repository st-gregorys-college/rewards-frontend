//!  ------------------------------------------------------------------------------------------
//!
//!  auth.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function checkAuthentication() {

    // Make sure Firebase Authentication is active
    firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
        // Check if user is a student or not
            if (isUserStudent(getUser())) {
                isStudent();

                // Last login time
                firebase.database().ref(`Users/Students/${getUser()}`).update({
                    lastLogon: `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`
                });
            } else {
                firebase.database().ref(`Users/Staff/${getUser()}`).on('value', user => {
                    
                    // Check if the staff member exists
                    if (user.val() == null) {
                        
                        // User does not exist, create a new entry
                        createNewStaffMember(getUser());

                        // Check if user is an administrator
                    } else if (user.val().isAdministrator) {
                        isAdministrator();
                        isStaff();
                        isYearCoordinator();

                        // Check if user is a staff member
                    } else if (user.val().isAdministrator == false) {
                        isStaff();

                        // Check if user is a year coordinator
                        if (user.val().YearCoordinator != null) {
                            isYearCoordinator(user.val().YearCoordinator);
                        } else {
                            hideElement('yearcoordinator-link');
                        }
                    }

                    // Last login time
                    firebase.database().ref(`Users/Staff/${getUser()}`).update({
                        lastLogon: `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`
                    });
                })
            }

            // Functions to be run at load
            if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
                loadItemLists();
                populateTopTen();
                getYearGroupTotals();
                getRecentPoints();
                
            } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
                
            } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
                
            } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
                
            } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
                
            }

            loadAvatar();
            displayUserPoints();
        }
    })
}

function isStudent() {
    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        enableTotalsButton();
        changeStageChallengeDropdown();
        enableNotifications();
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        showRedeemButtons();
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        
    }
}

function isStaff() {
    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        getStudentFromURL(window.location.href);
        showElement('searchInterface');
        loadSearchInterface();
        loadDropdownItems();

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        
    }

    showElement('staff-link');
}

function isAdministrator() {
    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        
    }

    showElement('admin-link');
}

function isYearCoordinator() {
    showElement('yearcoordinator-link');
}