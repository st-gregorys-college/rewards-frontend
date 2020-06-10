//!  ------------------------------------------------------------------------------------------
//!
//!  redeem.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var selectedReward;
var selectedRewardPoints;

function redeemReward(rewardsPoints, reward) {
    var currentPoints = 0;

    selectedReward = reward;
    selectedRewardPoints = rewardsPoints;

    firebase.database().ref(`Users/Students/${getUser()}`).once('value', user => {
          currentPoints = user.val().Points;
    })

    if (currentPoints >= rewardsPoints) {
        var balance = currentPoints - rewardsPoints;

        writeToElement('redeemPointsModalText', 
            `You will be claiming <strong>${reward}</strong> for <strong>${rewardsPoints}</strong> points.</br></br>
            <strong>Current Points:</strong> ${currentPoints}</br>
            <strong>Reward Points:</strong> ${rewardsPoints}</br>
            <strong>Points Balance:</strong> ${balance}</br></br>`
        );

        clickElement('displayRedeemPointsModalButton');
    } else {
        clickElement('displayInsufficientPointsModalButton');
    }
}

function redeemRewardConfirmed() {

    // Update user points - take away user points
    firebase.database().ref(`Users/Students/${getUser()}`).once('value', user => {
        var newPointsValue = parseInt(user.val().Points) - parseInt(selectedRewardPoints);

        firebase.database().ref(`Users/Students/${getUser()}`).update({
            Points: newPointsValue
        });
    })

    // Create a log when a student redeems a reward
    firebase.database().ref(`Logs/Redeemed_Rewards/${getUser()}`).push({
        Time: getDate(),
        Name: getUserName(),
        Reward: selectedReward 
    });

    document.getElementById('successAlert').style.display = "block";
}