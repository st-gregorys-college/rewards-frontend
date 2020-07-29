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
    var username = firebase.auth().currentUser.email;

    if (getLocalStorageItem('temporaryUser')) {
        if (username.startsWith('5') == false || username.startsWith('6') == false) {
            return getLocalStorageItem('temporaryUser').toLowerCase();
        }
    } else {
        return firebase.auth().currentUser.email.replace('@stgregs.nsw.edu.au', '').toLowerCase();
    }
}

function getUserName() {
    var username = firebase.auth().currentUser.email;

    if (getLocalStorageItem('temporaryUser')) {
        if (username.startsWith('5') == false || username.startsWith('6') == false) {
            return getLocalStorageItem('temporaryUser').toLowerCase();
        }
    } else {
        return firebase.auth().currentUser.displayName;
    }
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

    writeAuditLog(`New user has been created (${user.toLowerCase()})`, getUser());
}

function logOut() {
    clickElement('logoutModalButton');
}

function deauthenticateUser() {
    writeAuditLog(`User has deauthenticated`, getUser());

    setTimeout(() => {
        firebase.auth().signOut();
     }, 1500);
}

function disableUser(user) {
    if (user != '') {
        if (isUserStudent(user)) {
            const uid = firebase.auth().currentUser.uid;

            try {
                if (getLocalStorageItem('temporaryUser') === null) {
                    var settings = {
                        "url": "https://rewards.stgregs.nsw.edu.au/api/v1/account",
                        "method": "POST",
                        "timeout": 0,
                        "headers": {
                            "Authorization": `Bearer ${uid}`,
                            "Content-Type": "application/json"
                        },
                        "data": JSON.stringify({
                            "user": getUser(),
                        }),
                    };
                      
                    $.ajax(settings).done(function (response) {
                        console.log(response);
                    });
                }
            } catch (error) {
                console.log(error);
            }
        } else {
            firebase.database().ref(`Users/Staff/${user}`).update({
                disabled: true
            }).then(() => {
                writeAuditLog(`User disabled ${user}'s staff account`, getUser());
            });
        }
    }
}

function enableUser(user) {
    if (user != '') {
        if (isUserStudent(user)) {
            firebase.database().ref(`Users/Students/${user}/disabled`).remove().then(() => {
                writeAuditLog(`User enabled ${user}'s student account`, getUser());
            });
        } else {
            firebase.database().ref(`Users/Staff/${user}/disabled`).remove().then(() => {
                writeAuditLog(`User enabled ${user}'s staff account`, getUser());
            });;
        }
    }
}

function showChangeUserModal() {
    if (isAdmin) {
        clickElement('changeUserModalButton');
    }
}

function changeUser(username) {
    if (isAdmin) {
        if (username != '' ) {
            writeAuditLog(`User changed to ${username}`, getUser());
            setLocalStorageItem('temporaryUser', username);
            refreshPage(window.location.href);
        } else {
            alert('Please enter a valid username!');
        }
    } else {
        writeAuditLog(`Student tried to change to ${username}`, getUser());
    }
}

function revertUserBack() {
    removeLocalStorageItem('temporaryUser');
    refreshPage(window.location.href);
}