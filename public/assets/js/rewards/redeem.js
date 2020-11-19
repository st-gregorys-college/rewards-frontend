//!  ------------------------------------------------------------------------------------------
//!
//!  redeem.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var selectedReward = '';

function redeemReward(reward) {
    var rewardCost = 0;

    // Get the cost of the selected reward
    if (reward == "vip-gold-card") {
        rewardCost = 1000;

    } else if (reward == "$5-canteen-voucher") {
        rewardCost = 75;

    } else if (reward == "st-gregs-logo-sticker") {
        rewardCost = 50;
        
    } else if (reward == "canteen-line-pass-1-week") {
        rewardCost = 60;

    } else if (reward == "menu-log-lunch") {
        rewardCost = 200;

    } else if (reward == "$2-printing-credits") {
        rewardCost = 40;

    } else if (reward == "200-house-points") {
        rewardCost = 200;

    } else if (reward == "st-gregs-stationary") {
        rewardCost = 75;

    } else if (reward == "st-gregs-vintage-college-pin") {
        rewardCost = 500;

    } else if (reward == "st-gregs-water-bottle") {
        rewardCost = 175;

    } else if (reward == "wireless-headphones") {
        rewardCost = 250;

    } else if (reward == "st-gregs-vintage-rugby-jersey") {
        rewardCost = 750;

    } else if (reward == "st-gregs-sports-equipment") {
        rewardCost = 1000;

    } else if (reward == "st-gregs-shaving-kit") {
        rewardCost = 1000;

    } else if (reward == "gaming-mouse") {
        rewardCost = 1750;

    } else if (reward == "$50-event-cinema-tickets") {
        rewardCost = 2000;

    } else if (reward == "$50-jb-hifi-gift-card") {
        rewardCost = 2000;

    }

    // Get the current amount of points from the student
    firebase.database().ref(`Users/Students/${getUser()}`).once('value', user => {
          currentPoints = user.val().Points;
    })

    // Check if the student has enough points to redeem the reward
    if (currentPoints >= rewardCost) {
        var balance = currentPoints - rewardCost;

        writeToElement('redeemPointsModalText', 
            `You will be claiming <strong>${firstLetterUpperCase(reward)}</strong> for <strong>${rewardCost}</strong> points.</br></br>
            <strong>Current Balance:</strong> ${currentPoints} points</br>
            <strong>Reward Cost:</strong> ${rewardCost} points</br>
            <strong>Updated Balance:</strong> ${balance} points</br></br>`
        );

        selectedReward = reward;
        clickElement('displayRedeemPointsModalButton');
    } else {
        clickElement('displayInsufficientPointsModalButton');
    }
}

function redeemRewardConfirmed() {
    const uid = firebase.auth().currentUser.uid;

    var settings = {
        "url": `https://australia-southeast1-st-gregs-rewards-production.cloudfunctions.net/webApi/api/v1/rewards`,
        "method": "POST",
        "timeout": 0,
        "headers": {
            "Authorization": `Bearer ${uid}`,
            "Content-Type": "application/json"
        },
        "data": JSON.stringify({
            "user": getUser(),
            "reward": selectedReward,
        }),
      };
      
    $.ajax(settings).done(function (response) {
        if (response == 'Redeemed Reward!') {
            document.getElementById('successAlert').style.display = "block";
        } else if (response == 'An incorrect reward was provided!') {
            alert('You are not permitted to change the price of rewards! This event was logged.');
            writeAuditLog('User tried to change the price of a reward.', getUser());
        } else {
            alert('An unexpected error occurred! API Response: ' + response);
        }
    });
}