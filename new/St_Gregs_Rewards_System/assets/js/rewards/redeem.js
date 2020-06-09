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
          currentPoints = snapshot.val().Points;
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