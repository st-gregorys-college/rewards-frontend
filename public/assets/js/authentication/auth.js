//!  ------------------------------------------------------------------------------------------
//!
//!  auth.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

// TODO: TEST DISABLED USER STATE

/**
 * Handles the authentication states for all pages.
 * Redirects the user to the login page when unauthenticated
 * Redirects the user to the dashboard when the user is authenticated
 */
firebase.auth().onAuthStateChanged(user => {
    if (!user && pagePath() !== 'login') return redirect('/login/');
    if (user && pagePath() === 'login') return redirect('/');
});

/**
 * Handles the microsoft login popup
 */
async function loginWithMicrosoft() {
    const provider = new firebase.auth.OAuthProvider('microsoft.com');

    // Link Azure AD
    provider.setCustomParameters({
        tenant: 'de214aaf-7042-482c-a00c-fab6d7cae45f'
    });

    const {
        additionalUserInfo: {
            profile: result
        }
    } = await firebase.auth().signInWithPopup(provider);

    const name = `${result.givenName} ${result.surname}`;

    // Update profile
    await firebase.auth().currentUser.updateProfile({
        displayName: name,
    });
}


// TODO: REFACTOR
function showMicrosoftLogin(showMicrosoft) {
    const loginSwitch = document.getElementsByClassName('center-container');

    if (showMicrosoft) {
        loginSwitch[0].style = "display: block";
        loginSwitch[1].style = "display: none";
    } else {
        loginSwitch[0].style = "display: none";
        loginSwitch[1].style = "display: block";
    }
}


/**
 * Handles the local admin login using email and password
 */
async function localAdminLogin() {
    const email = document.getElementsByTagName('input')[0];
    const password = document.getElementsByTagName('input')[1];

    await firebase.auth().signInWithEmailAndPassword(
        email.value,
        password.value
    );

    await firebase.auth().currentUser.updateProfile({
        displayName: email.value.split('@')[0]
    })
}


/**
 * Handles the authentication of a user when trying to access various pages
 */
async function verifyAuthentication() {
    firebase.auth().onAuthStateChanged(async user => {
        const path = pagePath();

        // User is not authenticated
        if (!user) return;
        if (await isDisabled()) return;

        // Refresh user's claims
        firebase.auth().currentUser.getIdToken(true);

        // Show nav links
        if (await isStaff()) showElement('staff-link');
        if (await isYearCoordinator()) showElement('yearcoordinator-link');
        if (await isSystemAdministrator()) showElement('admin-link');

        // Run for all users
        loadAvatar();
        displayUserPoints();

        // Dashboard Page
        if (path === '') {
            if (await isStudent()) {
                enableTotalsButton();
                getStudentFromURL(window.location.href);
                changeStageChallengeDropdown();
                enablePushNotifications();
                lastLoginTime();
            }

            if (await isStaff()) {
                getStudentFromURL(window.location.href);
                showElement('searchInterface');
                loadSearchInterface();
                loadDropdownItems();
                getPointModifiers();
            }

            // Run for all users
            loadItemLists();
            populateTopTen();
            getYearGroupTotals();
            getRecentPoints();
            setFooter();
        }

        // Rewards Page
        if (path === 'rewards') {
            if (await isStudent()) {
                showRedeemButtons();
            }
        }

        // Green Stamps Page
        if (path === 'greenstamps') {
            if (await isStudent()) unauthorisedAccess(path);
            if (await isStaff()) getPointModifiers();
        }

        // Year Coordinator Page
        if (path === 'yearcoordinator') {
            if (await isStudent()) unauthorisedAccess(path);
            if (await isStaff()) unauthorisedAccess(path);
            if (await isYearCoordinator()) getStudents();
        }

        // Administration Page
        if (path === 'administration') {
            if (await isStudent()) unauthorisedAccess(path);
            if (await isStaff()) unauthorisedAccess(path);
            if (await isYearCoordinator()) unauthorisedAccess(path);
            if (await isAdministrator()) unauthorisedAccess(path);
        }
    });
}


/**
 * Get a list of the users authentication claims
 * @returns {Array} List of the auth claims
 */
async function getUserAuth() {
    const user = firebase.auth().currentUser;
    const { claims } = await user.getIdTokenResult();
    
    const userClaims = [];

    USER_AUTH_LEVELS.forEach(authLevel => {
        if (!claims[authLevel]) return;

        userClaims.push(authLevel);
    });

    return userClaims;
}


/**
 * Determine if the user is disabled or not
 * @returns {Boolean} User is disabled
 */
async function isDisabled() {
    const auth = await getUserAuth();

    return auth.includes('disabled');
}


/**
 * Determine if the user is a student or not
 * @returns {Boolean} User is a student
 */
async function isStudent() {
    const auth = await getUserAuth();

    return auth.includes('student');
}


/**
 * Determine if the user is staff or not
 * @returns {Boolean} User is staff
 */
async function isStaff() {
    const auth = await getUserAuth();
    
    return auth.includes('staff');
}


/**
 * Determine if the user is student services or not
 * @returns {Boolean} User is student services
 */
async function isStudentServices() {
    const auth = await getUserAuth();
    
    return auth.includes('studsvcs');
}


/**
 * Determine if the user is a year coordinator or not
 * @returns {Boolean} User is a year coordinator
 */
async function isYearCoordinator() {
    const auth = await getUserAuth();
    
    return auth.includes('yearco');
}


/**
 * Determine if the user is an administrator or not
 * @returns {Boolean} User is an administrator
 */
async function isAdministrator() {
    const auth = await getUserAuth();
    
    return auth.includes('admin');
}


/**
 * Determine if the user is a system administrator or not
 * @returns {Boolean} User is a system administrator
 */
async function isSystemAdministrator() {
    const auth = await getUserAuth();
    
    return auth.includes('sysadmin');
}


/**
 * Writes an audit log when a user tries to access 
 * a page they are unauthorised to access
 */
function unauthorisedAccess(page) {
    writeAuditLog(`User tried to access ${page} page`, getUser());
}


/**
 * Get the current page path without "/"
 * @return {String} Current page path
 */
function pagePath() {
    return window.location.pathname.replace(/\//g, '');
}


/**
 * Redirects to a specified page
 */
function redirect(path) {
    window.location.href = path;
}