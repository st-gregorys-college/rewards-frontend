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

    // var currentPoints = 0;

    // selectedReward = reward;

    // // Select points value
    // if (reward == "VIP Gold Card") {
    //     selectedRewardPoints = 1000;

    // } else if (reward == "$5 Canteen Voucher") {
    //     selectedRewardPoints = 75;

    // } else if (reward == "College Laptop Sticker") {
    //     selectedRewardPoints = 50;
        
    // } else if (reward == "Canteen Line Pass (1 week)") {
    //         selectedRewardPoints = 60;

    // } else if (reward == "Lunch Detention Pass") {
    //     selectedRewardPoints = 200;

    // } else if (reward == "$2 Printing Credits") {
    //     selectedRewardPoints = 40;

    // } else if (reward == "200 House Points") {
    //     selectedRewardPoints = 200;

    // } else if (reward == "St Gregs Stationary") {
    //     selectedRewardPoints = 75;

    // } else if (reward == "College Blazer Pin") {
    //     selectedRewardPoints = 500;

    // } else if (reward == "St Gregs College Water Bottle") {
    //     selectedRewardPoints = 175;

    // } else if (reward == "Wireless Headphones") {
    //     selectedRewardPoints = 250;

    // } else if (reward == "College Vintage Rugby Jersey") {
    //     selectedRewardPoints = 750;

    // } else if (reward == "St Gregs Sports Equipment") {
    //     selectedRewardPoints = 1000;

    // } else if (reward == "St Gregs Grooming Kit") {
    //     selectedRewardPoints = 1000;

    // } else if (reward == "Gaming Mouse") {
    //     selectedRewardPoints = 1750;

    // } else if (reward == "$50 Event Cinema Tickets") {
    //     selectedRewardPoints = 2000;

    // } else if (reward == "$50 JB Hifi Gift Card") {
    //     selectedRewardPoints = 2000;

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