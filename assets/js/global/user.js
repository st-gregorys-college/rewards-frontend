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
            }).then(() => {
                writeAuditLog(`User disabled ${user}'s student account`, getUser()).then(() => {});
            });
        } else {
            firebase.database().ref(`Users/Staff/${user}`).update({
                disabled: true
            }).then(() => {
                writeAuditLog(`User disabled ${user}'s staff account`, getUser()).then(() => {});
            });
        }
    }
}

function enableUser(user) {
    if (user != '') {
        if (isUserStudent(user)) {
            firebase.database().ref(`Users/Students/${user}/disabled`).remove().then(() => {
                writeAuditLog(`User enabled ${user}'s student account`, getUser()).then(() => {});
            });
        } else {
            firebase.database().ref(`Users/Staff/${user}/disabled`).remove().then(() => {
                writeAuditLog(`User enabled ${user}'s staff account`, getUser()).then(() => {});
            });;
        }
    }
}

function showChangeUserModal() {
    if (isUserStudent(getUser()) == false) {
        clickElement('changeUserModalButton');
    }
}

function changeUser(username) {
    if (username != '' ) {
        firebase.auth().currentUser.updateProfile({
            email: username + '@stgregs.nsw.edu.au'
        });
        
        console.log(firebase.auth().currentUser.email);
    } else {
        alert('Please enter a valid username!');
    }
}