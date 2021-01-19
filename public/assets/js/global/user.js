//!  ------------------------------------------------------------------------------------------
//!
//!  user.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

//TODO: Remove this function
function redirectUser(destination) {
    window.location.href = destination;
}

function getUser() {
    const username = firebase.auth().currentUser.email;

    if (getLocalStorageItem('temporaryUser')) {
        if (!isUserStudent(username)) {
            return getLocalStorageItem('temporaryUser').toLowerCase();
        }
    } else {
        return firebase.auth().currentUser.email.replace('@stgregs.nsw.edu.au', '').toLowerCase();
    }
}

function getUserName() {
    var username = firebase.auth().currentUser.email;

    if (getLocalStorageItem('temporaryUser')) {
        if (!isUserStudent(username)) {
            return getLocalStorageItem('temporaryUser').toLowerCase();
        }
    } else {
        return firebase.auth().currentUser.displayName;
    }
}

function isUserStudent(user) {
    if (user.startsWith(5) || user.startsWith(6) || user.startsWith(7)) {
        return true;
    } else {
        return false;
    }
}

function createNewStaffMember(user) {
    let administrator = (user.toLowerCase() == 'administrator') ? true : false;

    firebase.database().ref(`Users/Staff/${user.toLowerCase()}`).update({
        isAdministrator: administrator,
    }).then(() => {
        writeAuditLog(`New user has been created (${user.toLowerCase()})`, getUser());
    });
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
        const uid = firebase.auth().currentUser.uid;

        try {
            if (getLocalStorageItem('temporaryUser') === null) {
                var settings = {
                    "url": `https://rewards.stgregs.nsw.edu.au/api/v1/user/disable?originUser=${getUser()}`,
                    "method": "POST",
                    "timeout": 0,
                    "headers": {
                        "Authorization": `Bearer ${uid}`,
                        "Content-Type": "application/json"
                    },
                    "data": JSON.stringify({
                        "user": getUser(),
                        "userToDisable": user,
                    }),
                };

                $.ajax(settings).done(response => {
                    writeAuditLog(response, getUser());

                    console.log(response);

                    window.location.href = './../../pages/login/';
                });
            }
        } catch (error) {
            console.log(error);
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
        if (username != '') {
            if (isUserStudent(username)) {
                firebase.database().ref(`Users/Students/${username}`).once('value', user => {
                    if (user.val()) {
                        writeAuditLog(`User changed to ${username}`, getUser());
                        setLocalStorageItem('temporaryUser', username);
                        refreshPage(window.location.href);
                    } else {
                        alert(`${username} does not exist in the database. Make sure the user has previously logged in or exists in Microsoft AD.`);
                    }
                });
            } else {
                firebase.database().ref(`Users/Staff/${username}`).once('value', user => {
                    if (user.val()) {
                        writeAuditLog(`User changed to ${username}`, getUser());
                        setLocalStorageItem('temporaryUser', username);
                        refreshPage(window.location.href);
                    } else {
                        alert(`${username} does not exist in the database. Make sure the user has previously logged in or exists in Microsoft AD.`);
                    }
                });
            }
        } else {
            alert('Please enter a valid username!');
        }
    } else {
        writeAuditLog(`Student tried to change to ${username}`, getUser());
    }
}

function revertUserBack() {
    writeAuditLog(`User reverted back to their base profile.`, getUser());
    removeLocalStorageItem('temporaryUser');
    refreshPage(window.location.href);
}