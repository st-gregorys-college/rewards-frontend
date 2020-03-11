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

function redeemReward(rewardsPoints,reward) {

    writeToElement(`exampleModalLongTitle`, `Redeem Reward`)

    currentPoints = 0
    //database.ref('Users/Students/').child(getCurrentUser(false)).on('value', function(snapshot) {
    //     currentPoints = snapshot.val().Points
    // })

    if (currentPoints >= rewardsPoints){
        //Set something here so that when they click ok and redeemRewardConfirmed is clicked we can grab it to know which reward was selected.
        document.getElementById(`displayRedeemPointsModalButton`).click()
    } else {
        document.getElementById(`displayInsufficientPointsModalButton`).click()
    }
}

function redeemRewardConfirmed(){

    //! need to pass through the reward to this function.

    // Send email to Vetrano.

    // Take away the points from the user
        // database.ref('Users/Students/').child(getCurrentUser(false)).on('value', function(snapshot) {
        //     snapshot.val().Points =- rewardsPoints
        // })
}