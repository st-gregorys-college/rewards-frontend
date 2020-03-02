function onLoadFunctions() {
    loadAvatar()
}

function loadAvatar() {
    var firstInitial = localStorage.getItem('userFirst').charAt(0).toUpperCase()
    var lastInitial = localStorage.getItem('userLast').charAt(0).toUpperCase()

    document.getElementById('avatarInitials').innerText = firstInitial + lastInitial
}

// Deauthenticate user and return to login page
function logOut() {    
    firebase.auth().signOut()
}