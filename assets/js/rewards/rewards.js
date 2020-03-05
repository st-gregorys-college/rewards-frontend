function onLoadFunctions() {
    loadAvatar()
    displayUserPoints()
}

var database = firebase.database()

function loadAvatar() {
    var firstInitial = localStorage.getItem('userFirst').charAt(0).toUpperCase()
    var lastInitial = localStorage.getItem('userLast').charAt(0).toUpperCase()

    document.getElementById('avatarInitials').innerText = firstInitial + lastInitial
}

// Write text to element innerText
function writeToElement(elementId, elementText) {
    document.getElementById(elementId).innerHTML = elementText
}

// Show element from hidden state
function showElement(elementId) {
    document.getElementById(elementId).style = 'display: block'
}

// Hide element from visible state
function hideElement(elementId) {
    document.getElementById(elementId).style = 'display: none'
}

// Deauthenticate user and return to login page
function logOut() {    
    writeToElement(`exampleModalLongTitle`, `Sign Out`)
    writeToElement(`modalText`, `Are you sure you would like to sign out of your current session?`)

    document.getElementById(`displayModalButton`).click()
  }

  function getLocalStorageItem(key) {
    return localStorage.getItem(key)
}

  function getCurrentUser(displayEmailAddress) {
    if (displayEmailAddress == true) {
        return getLocalStorageItem('userEmail')
    }else{
        return getLocalStorageItem('userEmail').replace('@stgregs.nsw.edu.au', '')
    }
}
  
  function deauthenticate() {
    firebase.auth().signOut()
  }

  function displayUserPoints() {
    var studentNumber = getCurrentUser(false)

    console.log(studentNumber)

    database.ref('Users/Students/').child(studentNumber).on('value', function(snapshot) {
        console.log(snapshot.val())
        var points = snapshot.val().Points
        
        writeToElement('userPoints', `Points: ${points}`)
    })
}

  // Check authentication state of user, redirect user accordingly
firebase.auth().onAuthStateChanged(function(user) {
    if (user == null) {       
        window.location.href = "/pages/login/"
    }
})

function redeemReward() {
    writeToElement(`exampleModalLongTitle`, `Redeem Reward`)
    writeToElement(`modalText`, `You currently don't have enough points to redeem this reward.`)

    hideElement(`modalCancelButton`)
    document.getElementById(`modalOkayButton`).className = 'btn btn-primary'
    document.getElementById(`modalOkayButton`).innerText = 'Okay'
    document.getElementById(`modalOkayButton`).setAttribute(`onClick`, ``)

    document.getElementById(`displayModalButton`).click()
}