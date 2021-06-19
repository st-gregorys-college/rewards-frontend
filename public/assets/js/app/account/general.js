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
    const account = document.querySelector('#account');
    const name = document.querySelector('#name');
    const role = document.querySelector('#role');
    const avatar = document.querySelector('#avatar_upload'); 
    const betaSwitch = document.querySelector('#betaSwitch');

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

    const beta = await (
        await firebase.database().ref(`/Settings/${getUser()}/Interface/`).once('value')
    ).val()

    if (beta) toggleSwitch(betaSwitch);
}


document.querySelector('#betaSwitch').onclick = e => {
    toggleSwitch(e.target);
    
    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}`).update({
        Interface: {
            Beta: checked ? true : false
        }
    });

    showToast(
        'Beta Program',
        `Successfully opted ${checked ? 'into' : 'out of'} the beta program`
    );
}