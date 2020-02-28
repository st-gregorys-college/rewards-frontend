function onLoadFunctions() {
    loadAvatar()
}

function loadAvatar() {
    var firstInitial = localStorage.getItem('userFirst').charAt(0).toUpperCase()
    var lastInitial = localStorage.getItem('userLast').charAt(0).toUpperCase()

    document.getElementById('avatarInitials').innerText=  firstInitial + lastInitial
}

// Deauthenticate user and return to login page
function logOut() {    
    firebase.auth().signOut()
}

function prepareEmail() {

}

function sendEmail() {
    Email.send({
        SecureToken : "C973D7AD-F097-4B95-91F4-40ABC5567812",
        To : 'them@website.com',
        From : "you@isp.com",
        Subject : "This is the subject",
        Body : "And this is the body"
    }).then(
      message => alert(message)
    )
}