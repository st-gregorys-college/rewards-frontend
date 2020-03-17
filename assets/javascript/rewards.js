var selectedReward

if (!(isUserStudent(getUser()))){
    var x = document.getElementsByClassName("btn");
    var i;
    for (i = 0; i < x.length; i++) {
        x[i].style.display = 'none';
    }
}

function redeemReward(rewardsPoints, reward) {
    selectedReward = reward
    var currentPoints = 0

    database.ref('Users/Students/').child(getUser(false)).once('value', function(snapshot) {
          currentPoints = snapshot.val().Points
    })

    // This code may need to move into the snapshot to work.
    if (currentPoints >= rewardsPoints) {
        // Set some of the body of the modal
        var balance = currentPoints - rewardsPoints
        console.log(`Current Points: ${currentPoints}. Reward Cost: ${rewardsPoints} Balance: ${balance}.`)
        
        document.getElementById(`redeemPointsModalText`).innerHTML = 
        
        `
        You will be claiming <strong>${reward}</strong> for <strong>${rewardsPoints}</strong> points. </br></br>

        <strong>Current Points:</strong> ${currentPoints}</br>
        <strong>Reward Points:</strong> ${rewardsPoints}</br>
        <strong>Points Balance:</strong> ${balance}</br></br>
        `

        document.getElementById(`displayRedeemPointsModalButton`).click()
    } else {
        document.getElementById(`displayInsufficientPointsModalButton`).click()
    }
}

function redeemRewardConfirmed() {
    
    // Send email to Vetrano.
    // Send email - selectedReward
    // ${getUserName()} (${getUser()}) has redeemed selectedReward.

    // Take away the points from the user
    database.ref('Users/Students/').child(getCurrentUser(false)).once('value', function(snapshot) {
        snapshot.val().Points =- rewardsPoints
    })
}