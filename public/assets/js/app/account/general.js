//!  ------------------------------------------------------------------------------------------
//!
//!  /app/account/general.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * 
 */
async function loadAccountInformation() {
    const account = document.getElementById('account');
    const name = document.getElementById('name');
    const role = document.getElementById('role');
    const avatar = document.getElementById('avatar_upload'); 
    const betaSwitch = document.getElementById('beta-switch');

    const { email, displayName } = firebase.auth().currentUser;
    
    avatar.src = await getProfilePicture();
    account.innerText = email;
    name.value = displayName;

    let userType = null;

    if (await isStudent()) userType = 'Student';
    if (await isStaff()) userType = 'Staff';
    if (await isStudentServices()) userType = 'Student Services';
    if (await isYearCoordinator()) userType = 'Year Coordinator';
    if (await isAdministrator()) userType = 'Administrator';
    if (await isSystemAdministrator()) userType = 'System Administrator';

    role.value = userType;

    const profile = await firebase.database().ref(`${await isStudent() ? '/Users' : '/Staff'}/${getUser()}/`).once('value')

    if (profile.val().Beta) toggleSwitch(betaSwitch);
}


/**
 * 
 * @param {*} optin 
 */
async function betaOptIn(optin) {
    let path = `/Users/${getUser()}`;

    if (!await isStudent()) path = `/Staff/${getUser()}`;

    await firebase.database().ref(path).update({
        Beta: optin
    });

    let message = optin ? 'Successfully opted into the beta program' : 'Sucessfully opted out of the beta program';

    showToast('Beta Program', message);
}


document.getElementById('beta-switch').onclick = event => {
    toggleSwitch(event.target);

    const checked = event.target.getAttribute('checked');

    betaOptIn(checked);
}