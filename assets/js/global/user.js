//!  ------------------------------------------------------------------------------------------
//!
//!  user.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function redirectUser(destination) {
    window.location.href = destination;
}

function getUser() {
    return firebase.auth().currentUser.email.replace('@stgregs.nsw.edu.au', '').toLowerCase();
}

function getUserName() {
    return firebase.auth().currentUser.displayName;
}

function isUserStudent(user) {
    if (user.startsWith(5) || user.startsWith(6)) {
        return true;
    } else {
        return false;
    }
}

function isStudentServiceStaff(user) {
    if (user == 'dsherd' || user == 'lwilloughby' || user == 'junderwood') {
        return true;
    } else {
        return false;
    }
}

function createNewStaffMember(user) {
    if (user == 'administrator') {
        firebase.database().ref(`Users/Staff/${user.toLowerCase()}`).update({
            isAdministrator: true,
            YearCoordinator: 'All'
        });
    } else {
        firebase.database().ref(`Users/Staff/${user.toLowerCase()}`).update({
            isAdministrator: false,
        });
    }

    writeAuditLog(`New user has been created (${user.toLowerCase()})`, getUser()).then(() => {
        console.log('Created new audit log.');
    });
}

function logOut() {
    clickElement('logoutModalButton');
}

function deauthenticateUser() {
    writeAuditLog(`User has deauthenticated`, getUser()).then(() => {
        firebase.auth().signOut();
    });
}

function disableUser(user) {
    if (user != '') {
        if (isUserStudent(user)) {
            firebase.database().ref(`Users/Students/${user}`).update({
                disabled: true
            });
        } else {
            firebase.database().ref(`Users/Staff/${user}`).update({
                disabled: true
            });
        }
    }
}

function enableUser(user) {
    if (user != '') {
        if (isUserStudent(user)) {
            firebase.database().ref(`Users/Students/${user}`).update({
                disabled: false
            });
        } else {
            firebase.database().ref(`Users/Staff/${user}`).update({
                disabled: false
            });
        }
    }
}