//!  ----------------------------------------------------------------------------------------------
//!
//!  /app/auth/state.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


// Verify authentication when page loads
window.onload = () => verifyAuthentication();


/**
 * Handles the authentication states for all pages.
 * Redirects the user to the login page when unauthenticated
 * Redirects the user to the dashboard when the user is authenticated
 */
firebase.auth().onAuthStateChanged(async user => {
    if (!user && pagePath() !== 'login') return redirect('/login/');

    if (user && pagePath() === 'login') {
        createAuditLog('Authenticated', 'success');

        if (await (await getUserAuth()).length) {
            return redirect('/'); // User already has claims set
        }

        // TODO: Possibly move this to a cloud function triggered by new auth object
        // Determine what the user type is and set it using the API
        if (isNaN(getUser())) {
            await postRequest('/user/set/staff');
        } else {
            await postRequest('/user/set/student');
        }
        
        redirect('/');
    }
});


/**
 * Handles the authentication of a user when trying to access various pages
 */
async function verifyAuthentication() {
    firebase.auth().onAuthStateChanged(async user => {
        const path = pagePath();

        if (path === 'login') return;

        // If username has a hashtag, this indicates a very old login session.
        // It should be fixed if a re-authenticate is completed.
        if (user.displayName.includes('#')) {
            return await signOut();
        }

        // Refresh user auth claims, more for when a never before authenticated user logs in
        if (!await (await getUserAuth()).length) {
            await firebase.auth().currentUser.getIdToken(true);
        }

        // User is not authenticated
        if (!user) return;
        if (await isDisabled()) return;

        // Show nav links
        if (await isStaff()) showElement('nav-staff');
        if (await isYearLeader()) showElement('nav-yearco');
        if (await isSystemAdministrator()) showElement('nav-sysadmin');

        // Run for all users
        await getUserProfile();
        displayNavInfo();
        toastHandler();
        displayAccount();

        // Dashboard Page
        if (path === '' || path === 'dashboard') {
            await createAuditLog('Loaded Dashboard Page', 'success');
            
            const createStudentListener = new Promise((resolve, reject) => {
                firebase.database().ref('/Users/').on('value', async students => {
                    console.log('RETRIEVED STUDENTS...');

                    const _students = [];
                
                    // Format/extract student information
                    students.forEach(student => {
                        const name = student.val().Name.toLowerCase();
                
                        const firstName = name.split(' ')[0];
                        const lastName = name.substring(name.indexOf(' ')).replace(/\s/g, '');
                
                        _students.push({
                            FirstName: firstName[0].toUpperCase() + firstName.substring(1),
                            LastName: lastName.toUpperCase(),
                            ...student.val(),
                        });
                    });
                
                    // Sort students by last name
                    _students.sort(sortArrayByKey('LastName', 'asc'));
        
                    STUDENT_LIST = _students;
    
                    // Generate
                    generateYearGroupTotals();
                    generateHouseTotals();
                    generateTopTenCurrent();
                    generateTopTenTotals();
    
                    // Graphs
                    populateStageChallengeGraph();
                    populateYearTotalsGraph();
                    populateHouseTotalsGraph();
    
                    // Display
                    displayTopTen();
    
                    if (await isStudent()) {
                        populatePointsBreakdownChart();
                    }

                    resolve();
                });
            });

            await createStudentListener;
            
            if (await isStudent()) {
                enablePushNotifications();
                showElement('pointsBreakdown');
            }

            if (await isStaff()) {
                checkQR();
                loadStudentSearchAccordion();
                studentProfileModalHandler();
                await loadReasons();
                showElement('searchInterface');
            }

            return loadPage();
        }

        // Rewards Page
        if (path === 'rewards') {
            if (await isStudent()) {
                await changeRewardsListPerYearGroup();
            }

            loadRewardList();

            if (await isStudent()) {
                loadRedeemRewardButtons();
            }

            return loadPage();
        }

        // Green Stamps Page
        if (path === 'homerooms') {
            if (await isStudent()) {
                return unauthorisedAccess(path);
            }

            loadHomeroomList();

            return loadPage();
        }

        // Homeroom Page
        if (path.includes('homeroom')) {
            if (await isStudent()) {
                return unauthorisedAccess(path);
            }

            loadHomeroomData();
            studentProfileModalHandler();
            await displayHomeroomStudents();

            return loadPage();
        }

        // Year Coordinator Page
        if (path === 'yearleader') {            
            if (!await isYearLeader()) {
                return unauthorisedAccess(path);
            }

            await loadStudentMerits();
            
            return loadPage();
        }

        // Administration Page
        if (path === 'administration') {
            if (!await isSystemAdministrator()) {
                return unauthorisedAccess(path);
            }

            createAuditLog('Accessed administration page', 'success');

            await displayAuditLogs();
            await displayLastImport();

            return loadPage();
        }

        // Admin - All
        if (path === 'adminall') {
            if (!await isSystemAdministrator()) {
                return unauthorisedAccess(path);
            }
            
            return loadPage();
        }

        // General - Accounts Page
        if (path === 'accountgeneral') {
            await loadAccountInformation();

            return loadPage();
        }

        // Security - Accounts Page
        if (path === 'accountsecurity') {
            await loadLoginHistory();

            return loadPage();
        }

        // Notifications - Accounts Page
        if (path === 'accountnotifications') {
            await loadNotificationInformation();

            return loadPage();
        }
    });
}