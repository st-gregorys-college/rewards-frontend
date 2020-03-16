function redeemReward(rewardsPoints, reward) {
    currentPoints = 0
    // database.ref('Users/Students/').child(getCurrentUser(false)).on('value', function(snapshot) {
    //     currentPoints = snapshot.val().Points
    // })

    if (currentPoints >= rewardsPoints){
        //Set something here so that when they click ok and redeemRewardConfirmed is clicked we can grab it to know which reward was selected.
        document.getElementById(`displayRedeemPointsModalButton`).click()
    } else {
        document.getElementById(`displayInsufficientPointsModalButton`).click()
    }
}

function redeemRewardConfirmed() {
    //! need to pass through the reward to this function.

    // Send email to Vetrano.

    // Take away the points from the user
    // database.ref('Users/Students/').child(getCurrentUser(false)).on('value', function(snapshot) {
    //     snapshot.val().Points =- rewardsPoints
    // })
}