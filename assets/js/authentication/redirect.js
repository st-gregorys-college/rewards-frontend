//!  ------------------------------------------------------------------------------------------
//!
//!  redirect.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

firebase.auth().onAuthStateChanged(user => {
    
    // Login Redirection
    if (user) {
        if (isUserStudent(getUser())) {
            firebase.database().ref(`Users/Students/${getUser()}/disabled`).on('value', user => {
                if (user.val() == true) {
                    writeToElement('logging-in-message', '<p style="font-size: 12px; color: red;">Your account is disabled. Please visit IT.</p>');
                } else {
                    if (document.title == "St Greg\'s Rewards - Login") {
                        writeToElement('logging-in-message', 'Signing into account...');
                        writeAuditLog(`User has logged into dashboard`, getUser()).then(() => {
                            loginAuthRedirection();
                        });
                    }
                }
            })
        } else {
            firebase.database().ref(`Users/Staff/${getUser()}/disabled`).on('value', user => {
                if (user.val() == true) {
                    writeToElement('logging-in-message', '<p style="font-size: 12px; color: red;">Your account is disabled. Please visit IT.</p>');
                } else {
                    if (document.title == "St Greg\'s Rewards - Login") {
                        writeToElement('logging-in-message', 'Signing into account...');
                        writeAuditLog(`User has logged into dashboard`, getUser()).then(() => {
                            loginAuthRedirection();
                        });
                    }
                }
            })
        }
    } else {
        if (document.title != "St Greg\'s Rewards - Login") {
            redirectUser('/pages/login')
        }
    }
});

function loginAuthRedirection() {
    if (isUserStudent(getUser()) == false) {
        // var token = getLocalStorageItem('microsoftToken');
        // var request = new XMLHttpRequest;

        // // Create a new XHR API request
        // request.open("GET", "https://graph.microsoft.com/v1.0/me/photo/$value");
        // request.setRequestHeader("Authorization", "Bearer " + token);
        // request.responseType = "blob";

        // // Execute XHR Request
        // request.onload = function () {

        //     // Resource does not exist
        //     if (request.status === 404) {
        //         setLocalStorageItem('microsoftToken', null);
        //         redirectUser('/');
        //     } else {

        //         // Resource exists
        //         if (request.readyState === 4 && request.status === 200) {
        //             var reader = new FileReader();
    
        //             // Request loaded successfully
        //             reader.onload = function () {

        //                 // Save image in Firebase Storage
        //                 firebase.storage().ref(`staff-profile-pictures/${getUser()}.jpg`).put(request.response).then(snapshot => {
        //                     snapshot.ref.getDownloadURL().then(downloadUrl => {
                                
        //                         // Update user's profile
        //                         firebase.auth().currentUser.updateProfile({
        //                             photoURL: downloadUrl
        //                         }).then(() => {
        //                             removeLocalStorageItem('microsoftToken');
        //                             redirectUser('/');
        //                         }).catch(error => {
        //                             console.log('redirect.js (line 85) - loginAuthRedirection(): ', error);
        //                         });
        //                     });
        //                 });
        //             }
        //             reader.readAsDataURL(request.response);
        //         }
        //     }
        // }
        // request.send(null);

        redirectUser('/');
    } else {
        removeLocalStorageItem('microsoftToken');
        redirectUser('/');
    }
}