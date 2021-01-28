//!  ------------------------------------------------------------------------------------------
//!
//!  rewards.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


function rewardDescription(reward) {
    var currentDescription = '';

    // Select points value
    if (reward == "vip-gold-card") {
        currentDescription = 'Front of the line at the canteen and when boarding the bus. Valid for 12 months.';

    } else if (reward == "$5-canteen-voucher") {
        currentDescription = 'A voucher of credit to spend at the College canteen of the value of $5.';

    } else if (reward == "st-gregs-logo-sticker") {
        currentDescription = 'A5 size College crest logo sticker.';
        
    } else if (reward == "canteen-line-pass-1-week") {
            currentDescription = '1 week express entry to the College canteen.';

    } else if (reward == "menu-log-lunch") {
        currentDescription = '$10 credit lunch delivery of your choice, hot, ready and waiting for you at lunch!!';

    } else if (reward == "$2-printing-credits") {
        currentDescription = 'Print credit added to your account of $2 to use when photocopying or printing at school.';

    } else if (reward == "200-house-points") {
        currentDescription = 'To be added to the total of you House or Year group.';

    } else if (reward == "st-gregs-stationary") {
        currentDescription = 'A combination of pens, pencils, ruler and USB all presented in a St Greg’s case.';

    } else if (reward == "st-gregs-vintage-college-pin") {
        currentDescription = 'Choose from a variety of College vintage blazer pins from the 70’s, 80’s and 90’s!';

    } else if (reward == "st-gregs-water-bottle") {
        currentDescription = 'Sports water bottle with College logo.';

    } else if (reward == "wireless-headphones") {
        currentDescription = 'Wireless pods in a small case with College logo.';

    } else if (reward == "st-gregs-vintage-rugby-jersey") {
        currentDescription = 'Choose from a variety of College Rugby league and union tops.';

    } else if (reward == "st-gregs-sports-equipment") {
        currentDescription = 'Choose from a variety of sports equipment including, soccer, rugby and basketballs with the College logo in them. ';

    } else if (reward == "st-gregs-shaving-kit") {
        currentDescription = 'Small compact St Greg’s shaving kit with shaving cream, saving brush and balm.';

    } else if (reward == "gaming-mouse") {
        currentDescription = 'Portable gaming mouse with the St Greg’s logo.';

    } else if (reward == "$50-event-cinema-tickets") {
        currentDescription = '$50 Event Cinema Tickets';

    } else if (reward == "$50-jb-hifi-gift-card") {
        currentDescription = '$50 JB HiFi Gift Card';

    }

    writeToElement('rewardDescriptionModalText', `<strong>The ${firstLetterUpperCase(reward)} includes:</strong>`);
    writeToElement('rewardDescriptionModalConfirmationText', `<ul><li>${currentDescription}</li></ul>`);

    clickElement('displayRewardDescriptionModalButton');
}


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
    firebase.database().ref(`/Users/${getUser()}`).once('value', user => {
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

async function redeemRewardConfirmed() {
    const uid = firebase.auth().currentUser.uid;

    var settings = {
        "url": `https://rewards.stgregs.nsw.edu.au/api/v1/action/redeemreward/?originUser${getUser()}&reward=${selectedReward}`,
        "method": "POST",
        "timeout": 0,
        "headers": {
            "Authorization": `Bearer ${uid}`,
        },
      };
      
    $.ajax(settings).done(function (response) {
        if (response == 'Redeemed Reward!') {
            document.getElementById('successAlert').style.display = "block";
        } else if (response == 'An incorrect reward was provided!') {
            alert('You are not permitted to change the price of rewards! This event was logged.');
        } else {
            alert('An unexpected error occurred! API Response: ' + response);
        }
    });
}