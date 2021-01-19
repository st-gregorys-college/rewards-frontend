//!  ------------------------------------------------------------------------------------------
//!
//!  auth.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var isYearCoordinator = false;
var isAdmin = false;

function checkAuthentication() {

    // Make sure Firebase Authentication is active
    firebase.auth().onAuthStateChanged(user => {
        if (user) {

            // Check if user is a student or not
            if (isUserStudent(getUser())) {
                firebase.database().ref(`Users/Students/${getUser()}/disabled`).on('value', user => {
                    if (user.val() == null) {
                        
                        if (document.title == 'St Greg\'s Rewards - Dashboard') {
                            //! TEMP --------------------------------------------------------
                            const adminUsers = ['administrator', 'rbisset', 'training05'];

                            if (!getUser().includes(adminUsers)) {
                                return firebase.auth().signOut();
                            }
                            //! TEMP --------------------------------------------------------

                            enableTotalsButton();
                            getStudentFromURL(window.location.href);
                            changeStageChallengeDropdown();
                            enableNotifications();
                            lastLoginTime();
                    
                        } else if (document.title == 'St Greg\'s Rewards - Rewards') {
                            showRedeemButtons();

                        } else if (document.title == 'St Greg\'s Rewards - Administration') {
                            writeAuditLog(`User tried to access administration page`, getUser());
                            disableUser(getUser());
                    
                        } else if (document.title == 'St Greg\'s Rewards - Green Stamps') {
                            writeAuditLog(`User tried to access green stamps page`, getUser());
                            disableUser(getUser());
                    
                        } else if (document.title == 'St Greg\'s Rewards - Year Coordinator') {
                            writeAuditLog(`User tried to access year coordinator page`, getUser());
                            disableUser(getUser());

                        } else if (document.title == 'St Greg\'s Rewards - Profile') {

                        }

                    } else {
                        redirectUser('../../pages/login/');
                    }
                });

            } else {
                // User is not a student - must be staff or administrator
                firebase.database().ref(`Users/Staff/${getUser()}`).once('value', user => {
                    
                    // Check if the staff member exists
                    if (user.val() == null) {
                        
                        // User does not exist, create a new entry
                        createNewStaffMember(getUser());

                        // Check if user is an administrator
                    } else if (user.val().isAdministrator) {
                        document.getElementById('dropdown-menu').innerHTML = `
                            <a class="dropdown-item" href="#" onclick="showChangeUserModal()">Change User</a>
                            <div class="dropdown-divider"></div>` 
                            
                            + document.getElementById('dropdown-menu').innerHTML;
                        
                        if (document.title == 'St Greg\'s Rewards - Dashboard') {
                            getStudentFromURL(window.location.href);
                            showElement('searchInterface');
                            loadSearchInterface();
                            loadDropdownItems();
                            getPointModifiers()
                    
                        } else if (document.title == 'St Greg\'s Rewards - Rewards') {
                            
                        } else if (document.title == 'St Greg\'s Rewards - Administration') {
                            getRewards();
                            getAllStudents();
                            getAllStaff();
                            getPointModifiers();
                            loadPointModifiers();
                    
                        } else if (document.title == 'St Greg\'s Rewards - Green Stamps') {
                            getPointModifiers()
                            
                        } else if (document.title == 'St Greg\'s Rewards - Year Coordinator') {
                            getStudents();

                        }
                    
                        showElement('yearcoordinator-link');
                        showElement('staff-link');
                        showElement('admin-link');
                        
                        isAdmin = true;
                        isYearCoordinator = true;
                        userYearGroup = 'All';

                        lastLoginTime();

                        // Check if user is a staff member
                    } else if (user.val().isAdministrator == false) {
                        isAdmin = false;
                        hideElement('admin-link');

                        // Check if user is a year coordinator
                        if (user.val().YearCoordinator != null) {
                            showElement('yearcoordinator-link');
                            isYearCoordinator = true;
                            userYearGroup = user.val().YearCoordinator;

                            if (document.title == 'St Greg\'s Rewards - Dashboard') {
                                getStudentFromURL(window.location.href);
                                showElement('searchInterface');
                                loadSearchInterface();
                                loadDropdownItems();
                                getPointModifiers()
                        
                            } else if (document.title == 'St Greg\'s Rewards - Rewards') {
                                
                            } else if (document.title == 'St Greg\'s Rewards - Administration') {
                                if (isAdmin == false) {
                                    redirectUser('./');
                                }
                        
                            } else if (document.title == 'St Greg\'s Rewards - Green Stamps') {
                                getPointModifiers()
                        
                            } else if (document.title == 'St Greg\'s Rewards - Year Coordinator') {
                                if (isYearCoordinator == false) {
                                    redirectUser('./');
                                }
                        
                                getStudents();
                            }

                            lastLoginTime();
                        
                            showElement('staff-link');
                        } else {
                            hideElement('yearcoordinator-link');
                            isYearCoordinator = false;

                            if (document.title == 'St Greg\'s Rewards - Dashboard') {
                                getStudentFromURL(window.location.href);
                                showElement('searchInterface');
                                loadSearchInterface();
                                loadDropdownItems('reasonDropdownMenu');
                                getPointModifiers()
                        
                            } else if (document.title == 'St Greg\'s Rewards - Rewards') {
                                
                            } else if (document.title == 'St Greg\'s Rewards - Administration') {
                                if (isAdmin == false) {
                                    redirectUser('./');
                                }
                        
                            } else if (document.title == 'St Greg\'s Rewards - Green Stamps') {
                                getPointModifiers()
                        
                            } else if (document.title == 'St Greg\'s Rewards - Year Coordinator') {
                                if (isYearCoordinator == false) {
                                    redirectUser('./');
                                }
                        
                                getStudents();
                            }

                            lastLoginTime();
                        
                            showElement('staff-link');
                        }
                    }
                });
            }

            // Functions to be run at load
            if (document.title == 'St Greg\'s Rewards - Dashboard') {
                loadItemLists();
                populateTopTen();
                getYearGroupTotals();
                getRecentPoints();
                
            } else if (document.title == 'St Greg\'s Rewards - Profile') {
                loadUserName();
                getUserProfile();
            }

            loadAvatar();
            displayUserPoints();
        }
    });
}