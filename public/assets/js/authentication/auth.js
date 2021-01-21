//!  ------------------------------------------------------------------------------------------
//!
//!  auth.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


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
        if (await isStaff()) {
            showElement('staff-link');
            await displayUserType();
        }

        if (await isStudent()) displayUserPoints();
        // if (await isYearCoordinator()) showElement('yearcoordinator-link'); // TODO: FIX YEAR COORDINATOR PAGE
        if (await isSystemAdministrator()) showElement('admin-link');

        // Run for all users
        await displayUserAvatar();

        // Dashboard Page
        if (path === '') {
            if (await isStudent()) {
                await checkQR();
                enableTotalsButton();
                changeStageChallengeDropdown();
                enablePushNotifications();
            }

            if (await isStaff()) {
                await checkQR();
                showElement('searchInterface');
                loadSearchInterface();
                loadDropdownItems();
                getPointModifiers();
            }

            // Run for all users
            getYearGroupTotals();
            setFooter();
            await loadItemLists();
            await getRecentPoints();
            populateTopTen();

            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);
        }

        // Rewards Page
        if (path === 'rewards') {
            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);

            if (await isStudent()) return showRedeemButtons();
        }

        // Green Stamps Page
        if (path === 'greenstamps') {
            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);

            getPointModifiers();

            if (await isStudent()) return unauthorisedAccess();
        }

        // Year Coordinator Page
        if (path === 'yearcoordinator') {
            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);

            getStudents();
            
            if (await isYearCoordinator()) return;
            if (await isAdministrator()) return;
            if (await isSystemAdministrator()) return;
            if (await isStudent()) return unauthorisedAccess();
            if (await isStaff()) return unauthorisedAccess();
        }

        // Administration Page
        if (path === 'administration') {
            hideElement(`navbar-loader`);
            showElement(`navbar-underline`);

            await loadPointModifiers();
            getRewards();

            if (await !isSystemAdministrator()) return unauthorisedAccess();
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
function unauthorisedAccess() {
    return redirect('/');
}


/**
 * Get the current page path without "/"
 * @return {String} Current page path
 */
function pagePath() {
    return window.location.pathname.replace(/\//g, '');
}


/**
 * Gets the key and value pair for the page search query
 */
function pageQuery() {
    const query = window.location.search.split('=');

    return {
        key: query[0].replace('?', ''),
        value: query[1]
    };
}


/**
 * Redirects to a specified page
 */
function redirect(path) {
    window.location.href = path;
}


/**
 * Get the currently logged in username
 */
function getUser() {
    return firebase.auth().currentUser.email.split('@')[0];
}


/**
 * Get the currently logged in users name
 */
function getUserName() {
    return firebase.auth().currentUser.displayName;
}


// TODO: REMOVE THIS
function isUserStudent(user) {
    if (user.startsWith(5) || user.startsWith(6) || user.startsWith(7)) {
        return true;
    } else {
        return false;
    }
}


/**
 * Sign out user
 */
function signOut() {
    firebase.auth().signOut();
}


/**
 * Displays the students points balance in the navbar
 */
function displayUserPoints() {
    firebase.database().ref(`//Users/${getUser()}/Points`).on('value', rawPoints => {
        writeToElement('userPoints', `Points: ${Math.floor(rawPoints.val())}`);
    });
}


/**
 * Displays the users authentication type in the navbar
 */
async function displayUserType() {
    if (await isSystemAdministrator()) return writeToElement('userPoints', 'System Administrator');
    if (await isYearCoordinator()) writeToElement('userPoints', 'Administrator');
    if (await isStudentServices()) return writeToElement('userPoints', 'Student Services');
    if (await isYearCoordinator()) return writeToElement('userPoints', 'Year Coordinator');
    if (await isStaff()) return writeToElement('userPoints', 'Staff');
}


/**
 * Displays the users avatar in the navbar
 */
async function displayUserAvatar() {
    if (await isStaff()) {
        writeToElement('user-profile-avatar', getUser().substring(0, 2).toUpperCase());
    } else {
        document.getElementById('user-profile-avatar').style = `background-image: url(${await getProfilePicture()}); outline: 0;`;
    }
}


/**
 * Gets the users profile picture url
 */
async function getProfilePicture(user) {
    let profileURL = null;
    let profileUser = user || getUser();

    profileURL = await (await firebase.database().ref(`//Users/${profileUser}/ProfileURL`).once('value')).val();

    return profileURL || '/assets/img/user.png';
}


/**
 * Gets the point modifiers for each year group
 * @param {String} yearGroup Specify year group
 * @return {Number} Point modifier for specified year group
 * @return {Array} Array of point modifiers for each year group
 */
async function getPointMod(yearGroup) {
    let pointMod = [];

    // If no year group is specified, return the values of all year groups
    if (!yearGroup) {
        const pointModifiers = await (await firebase.database().ref('Items/PointModifiers/').once('value')).val();

        // Only year 7 - 12
        for (i = 7; i <= 12; i++) {
            pointMod[i] = parseInt(pointModifiers['Year' + i]);
        }

        return pointMod;
    } else {
        return await (await firebase.database().ref(`Items/PointModifiers/Year${yearGroup}`).once('value')).val();
    }
}