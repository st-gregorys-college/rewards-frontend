//!  ----------------------------------------------------------------------------------------------
//!
//!  authentication.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


/**
 * Handles the authentication states for all pages.
 * Redirects the user to the login page when unauthenticated
 * Redirects the user to the dashboard when the user is authenticated
 */
firebase.auth().onAuthStateChanged(async user => {
    if (!user && pagePath() !== 'login') return redirect('/login/');

    if (user && pagePath() === 'login') {
        createAuditLog('Authenticated via Microsoft OAuth', 'success');

        if (await (await getUserAuth()).length) return redirect('/'); // User already has claims set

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
    });
}


/**
 * Handles the authentication of a user when trying to access various pages
 */
async function verifyAuthentication() {
    firebase.auth().onAuthStateChanged(async user => {
        const path = pagePath();

        // If username has a hashtag, this indicates a very old login session.
        // It should be fixed if a reauth is completed.
        if (user.displayName.includes('#')) return await signOut();

        // Refresh user auth claims, more for when a never before authenticated user logs in
        if (!await (await getUserAuth()).length) await firebase.auth().currentUser.getIdToken(true);

        // User is not authenticated
        if (!user) return;
        if (await isDisabled()) return;

        // Show nav links
        if (await isStaff()) showElement('staff-link');
        if (await isSystemAdministrator()) showElement('admin-link');
        if (await isStudent()) displayUserPoints();
        if (await isYearCoordinator()) showElement('yearcoordinator-link');

        // Run for all users
        await displayUserType();
        await displayUserAvatar();
        toastHandler();

        // Dashboard Page
        if (path === '') {

            // Run for all users
            await loadItemLists();
            await getRecentStudentLogs();
            await populateDashboardGraphs();
            await createAuditLog('Accessed dashboard page', 'success');
            await displayTopTen();
            setFooter();

            if (await isStudent()) {
                await checkQR();
                await displayRecentPointsTotalButton();
                await updateStageChallengeDropdown();
                enablePushNotifications();
            }

            if (await isStaff()) {
                await checkQR();
                await loadStudentList();
                showElement('search-interface');
            }

            return loadPage();
        }

        // Rewards Page
        if (path === 'rewards') {
            loadRewardList();

            if (await isStudent()) { 
                loadRedeemRewardButtons(); 
                await changeRewardsListPerYearGroup(); 
            }

            return loadPage();
        }

        // Green Stamps Page
        if (path === 'greenstamps') {
            if (await isStudent()) return unauthorisedAccess(path);

            loadHomeroomList();

            return loadPage();
        }

        // Homeroom Page
        if (path.includes('greenstamps') && path.includes('homeroom')) {
            if (await isStudent()) return unauthorisedAccess(path);

            await loadStudentsList();

            return loadPage();
        }

        // Year Coordinator Page
        if (path === 'yearcoordinator') {            
            if (!await isSystemAdministrator() ||
                !await isAdministrator() ||
                !await isYearCoordinator()
            ) return unauthorisedAccess(path);

            await loadStudentMerits();
            
            return loadPage();
        }

        // Administration Page
        if (path === 'administration') {
            if (!await isSystemAdministrator()) return unauthorisedAccess(path);

            createAuditLog('Accessed administration page', 'success');
            await displayAuditLogs();
            await displayLastImport();

            return loadPage();
        }
    });
}


// TODO: REFACTOR
//! This can be removed when a new system is put in place
function showMicrosoftLogin(showMicrosoft) {
    const loginSwitch = document.getElementsByClassName('center-container');

    if (showMicrosoft) {
        loginSwitch[0].style = "display: block";
        loginSwitch[1].style = "display: none !important";
    } else {
        loginSwitch[0].style = "display: none !important";
        loginSwitch[1].style = "display: block";
    }
}