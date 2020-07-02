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

function redeemReward(reward) {
    writeToElement('insufficientPointsModalText', 
        `We are having problems with our system and you are unable to redeem points at this time!<br></br> Please see Mr Vetrano to make arrangements. <br><br> We are trying to fix this issue as quickly as possible. Thank you for your cooperation.`
    );

    writeToElement('insufficientPointsModalLongTitle', 'Redeem Rewards Outage');
    clickElement('displayInsufficientPointsModalButton');

    // // Select points value
    // if (reward == "vip-gold-card") {
    //     currentDescription = '1000';

    // } else if (reward == "$5-canteen-voucher") {
    //     currentDescription = '75';

    // } else if (reward == "st-gregs-logo-sticker") {
    //     currentDescription = '50';
        
    // } else if (reward == "canteen-line-pass-1-week") {
    //         currentDescription = '60';

    // } else if (reward == "menu-log-lunch") {
    //     currentDescription = '200';

    // } else if (reward == "$2-printing-credits") {
    //     currentDescription = '40';

    // } else if (reward == "200-house-points") {
    //     currentDescription = '200';

    // } else if (reward == "st-gregs-stationary") {
    //     currentDescription = '75';

    // } else if (reward == "st-gregs-vintage-college-pin") {
    //     currentDescription = '500';

    // } else if (reward == "st-gregs-water-bottle") {
    //     currentDescription = '175';

    // } else if (reward == "wireless-headphones") {
    //     currentDescription = '250';

    // } else if (reward == "st-gregs-vintage-rugby-jersey") {
    //     currentDescription = '750';

    // } else if (reward == "st-gregs-sports-equipment") {
    //     currentDescription = '1000';

    // } else if (reward == "st-gregs-shaving-kit") {
    //     currentDescription = '1000';

    // } else if (reward == "gaming-mouse") {
    //     currentDescription = '1750';

    // } else if (reward == "$50-event-cinema-tickets") {
    //     currentDescription = '2000';

    // } else if (reward == "$50-jb-hifi-gift-card") {
    //     currentDescription = '2000';

    // }

    // // Get the current amount of points from the student
    // firebase.database().ref(`Users/Students/${getUser()}`).once('value', user => {
    //       currentPoints = user.val().Points;
    // })

    // // Check if the student has enough points to redeem the reward
    // if (currentPoints >= selectedRewardPoints) {
    //     var balance = currentPoints - selectedRewardPoints;

    //     writeToElement('redeemPointsModalText', 
    //         `You will be claiming <strong>${reward}</strong> for <strong>${selectedRewardPoints}</strong> points.</br></br>
    //         <strong>Current Points:</strong> ${currentPoints}</br>
    //         <strong>Reward Points:</strong> ${selectedRewardPoints}</br>
    //         <strong>Points Balance:</strong> ${balance}</br></br>`
    //     );

    //     clickElement('displayRedeemPointsModalButton');
    // } else {
    //     clickElement('displayInsufficientPointsModalButton');
    // }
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
    // getusername is different now - change it
    firebase.database().ref(`Logs/Redeemed_Rewards/${getUser()}`).push({
        Time: getDate(),
        Name: getUserName(),
        Reward: selectedReward 
    });

    document.getElementById('successAlert').style.display = "block";
}