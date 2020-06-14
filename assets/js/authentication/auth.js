//!  ------------------------------------------------------------------------------------------
//!
//!  auth.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var isYearCoordinator = false;
var isAdmin = false;

function checkAuthentication() {

    // Make sure Firebase Authentication is active
    firebase.auth().onAuthStateChanged(function(user) {
        if (user) {
        // Check if user is a student or not
        if (isUserStudent(getUser())) {
            firebase.database().ref(`Users/Students/${getUser()}/disabled`).on('value', user => {
                if (user.val() == null) {
                    isStudent();
                } else {
                    deauthenticateUser();
                }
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
                    isAdmin = true;
                    isYearCoordinator = true;
                    userYearGroup = 'All';

                    // Check if user is a staff member
                } else if (user.val().isAdministrator == false) {
                    isStaff();
                    isAdmin = false;
                    hideElement('admin-link');

                    // Check if user is a year coordinator
                    if (user.val().YearCoordinator != null) {
                        showElement('yearcoordinator-link');
                        isYearCoordinator = true;
                        userYearGroup = user.val().YearCoordinator;

                    } else {
                        hideElement('yearcoordinator-link');
                        isYearCoordinator = false;
                    }
                }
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
        lastLoginTime();

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        showRedeemButtons();
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        writeAuditLog(`User tried to access administration page`, getUser()).then(() => {
            disableUser(getUser());
            redirectUser('/');
        });

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        writeAuditLog(`User tried to access green stamps page`, getUser()).then(() => {
            disableUser(getUser());
            redirectUser('/');
        });

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        writeAuditLog(`User tried to access year coordinator page`, getUser()).then(() => {
            disableUser(getUser());
            redirectUser('/');
        });
    }
}

function isStaff() {
    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        getStudentFromURL(window.location.href);
        showElement('searchInterface');
        loadSearchInterface();
        loadDropdownItems();
        lastLoginTime();

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        if (isAdmin == false) {
            writeAuditLog(`User tried to access administration page`, getUser()).then(() => {
                disableUser(getUser());
                redirectUser('/');
            });
        }

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        if (isYearCoordinator == false) {
            writeAuditLog(`User tried to access year coordinator page`, getUser()).then(() => {
                disableUser(getUser());
                redirectUser('/');
            });
        }

        getLowestPoints();
    }

    showElement('staff-link');
}

function isAdministrator() {
    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        getStudentFromURL(window.location.href);
        showElement('searchInterface');
        loadSearchInterface();
        loadDropdownItems();
        lastLoginTime();

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Rewards') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Administration') {
        getRewards();
        getAllStudents();
        getAllStaff();

    } else if (getWindowTitle() == 'St Greg\'s Rewards - Green Stamps') {
        
    } else if (getWindowTitle() == 'St Greg\'s Rewards - Year Coordinator') {
        getLowestPoints();
    }

    showElement('yearcoordinator-link');
    showElement('staff-link');
    showElement('admin-link');
}

function lastLoginTime() {
    var currentTime = `${getDate().substring(0, 10)} ${convertTime(getDate().substring(16, 21))}`

    // Don't run if we are debugging and working on dev versions of the app - this can be removed in the production version
    if (getUser() != '63895' && getUser() != 'rbisset' && getUser() != 'training05') {
        if (isUserStudent(getUser())) {
            firebase.database().ref(`Users/Students/${getUser()}`).update({
                lastLogon: currentTime
            });
    
        } else {
            firebase.database().ref(`Users/Staff/${getUser()}`).update({
                lastLogon: currentTime
            });
        }
    }
}