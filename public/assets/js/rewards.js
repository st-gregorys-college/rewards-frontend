//!  ------------------------------------------------------------------------------------------
//!
//!  rewards.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * List of all available rewards, their proper name, description and price.
 * 
 * [0] Proper names
 * [1] Description
 * [2] Price
 */
var rewardList = {
    "st-gregs-cap": ['St Greg\'s Cap', 'A cap with the College colours and the St Greg\'s crest. Limited amounts available!', 250],
    "vip-gold-card": ['VIP Gold Card', 'Front of the line at the canteen and when boarding the bus. Valid for 12 months.', 1000],
    "$5-canteen-voucher": ['$5 Canteen Voucher', 'A voucher of credit to spend at the College canteen of the value of $5.', 75],
    "st-gregs-logo-sticker": ['St Greg\'s Logo Sticker', 'A5 size College crest logo sticker.', 50],
    "canteen-line-pass-1-week": ['Canteen Line Pass - 1 Week', '1 week express entry to the College canteen.', 60],
    "menu-log-lunch": ['Menu Log Lunch', '$10 credit lunch delivery of your choice, hot, ready and waiting for you at lunch!!', 200],
    "$2-printing-credits": ['$2 Printing Credits', 'Print credit added to your account of $2 to use when photocopying or printing at school.', 40],
    "200-house-points": ['200 House Points', 'To be added to the total of your House or Year Group.', 200],
    "st-gregs-stationary": ['St Greg\'s Stationary', 'A combination of pens, pencils, ruler and USB all presented in a St Greg\'s case', 75],
    "st-gregs-vintage-college-pin": ['St Greg\'s Vintage College Pin', 'Choose from a variety of College vintage blazer pins from the 70’s, 80’s and 90’s!', 500],
    "st-gregs-water-bottle": ['St Greg\'s Water Bottle', 'Sports water bottle with College logo.', 175],
    "wireless-headphones": ['Wireless Headphones', 'Wireless pods in a small case with College logo.', 250],
    "st-gregs-vintage-rugby-jersey": ['St Greg\'s Vintage Rugby Jersey', 'Choose from a variety of College Rugby league and union tops.', 750],
    "st-gregs-sports-equipment": ['St Greg\'s Sports Equipment', 'Choose from a variety of sports equipment including, soccer, rugby and basketballs with the College logo in them.', 1000],
    "st-gregs-shaving-kit": ['St Greg\'s Shaving Kit', 'Small compact St Greg’s shaving kit with shaving cream, saving brush and balm.', 1000],
    "gaming-mouse": ['Gaming Mouse', 'Portable gaming mouse with the St Greg’s logo.', 1750],
    "$50-event-cinema-tickets": ['$50 Event Cinema Gift Card', '$50 Event Cinema Gift Card.', 2000],
    "$50-jb-hifi-gift-card": ['$50 JB HI-FI Gift Card', '$50 JB HiFi Gift Card.', 2000]
};

/**
 * Loads a list of rewards on the page from the rewardList array.
 */
async function loadRewardList() {
    const container = document.getElementById('reward-list');

    Object.keys(rewardList).forEach(key => {
        const reward = rewardList[key];

        container.innerHTML += `
        <div class="col-sm-3">
            <div class="card">
                <div class="card-body">
                    <h5 class="card-title">
                        ${reward[0]}
                        <button type="button" class="info-button" onclick="loadRewardDescription('${key}')" data-bs-toggle="modal" data-bs-target="#rewardDescriptionModal">?</button>
                    </h5>
                    <p class="card-text">${reward[2]} points</p>
                    <button type="button" id="${reward[0]}" class="btn btn-sm btn-primary btn-redeem hidden" onclick="confirmRedeem('${key}')">Redeem</button>
                </div>
            </div>
        </div>`;
    });

    // Adjust rewards based on availability, for students only.
    const student = await firebase.database().ref(`/Users/${getUser()}/`).once('value');
    if (Number.isInteger(student)){
        const yearGroup = "Year" + student.val().YearGroup;

        // St Greg's Cap
        rewardList['st-gregs-cap'][2] = await (await firebase.database().ref(`/Items/RewardsPriceLists/Caps/${yearGroup}`).once('value')).val();
        const capsAvailable = await (await firebase.database().ref(`/Items/AvailableCaps/${yearGroup}`).once('value')).val();
    
        if (capsAvailable == 0) {
            document.getElementById("St Greg's Cap").innerHTML = 'SOLD OUT'
            document.getElementById("St Greg's Cap").disabled = true
        }
    }   

}


/**
 * Loads a modal with a description of the reward
 * 
 * @param {String} key The key for the rewardList array to reference the selected reward
 */
function loadRewardDescription(key) {
    document.getElementById('rewardDescriptionTitle').innerText = rewardList[key][0];
    document.getElementById('rewardDescriptionBody').innerText = rewardList[key][1];

    if (key == 'st-gregs-cap'){
        document.getElementById('rewardDescriptionBody').innerHTML += "<div style='text-align: center; padding: 20px'><img src='/assets/img/cap.png' alt='St Gregs Cap' width='50%'></div>"
    }
}


// async function changeRewardsListPerYearGroup() {
//     const student = await firebase.database().ref(`/Users/${getUser()}/`).once('value');
//     const yearGroup = "Year" + student.val().YearGroup;

//     // St Greg's Cap
//     rewardList['st-gregs-cap'][2] = await (await firebase.database().ref(`/Items/RewardsPriceLists/Caps/${yearGroup}`).once('value')).val();
//     const capsAvailable = await (await firebase.database().ref(`/Items/AvailableCaps/${yearGroup}`).once('value')).val();

//     if (capsAvailable == 0) {
//         document.getElementById("St Greg's Cap").innerHTML = 'SOLD OUT'
//         document.getElementById("St Greg's Cap").disabled = true
//         document.getElementById("St Greg's Cap").classList.toggle('hidden')
//     }
    
// }

/**
 * Determines if the user has enough points to redeem the reward, if so, 
 * a modal displays to confirm the reward redemption.
 * 
 * @param {String} key Identifier key for the reward item in the rewardsList
 */
async function confirmRedeem(key) {
    if (!rewardList[key]) {
        createAuditLog('Modification was made to a reward item when trying to redeem rewards', 'security');
    } else {
        const points = await (
            await firebase.database().ref(`/Users/${getUser()}/Points`).once('value')
        ).val();
    
        const balance = points - rewardList[key][2];
    
        // Validate the student has enough points to purchase.
        // Math.sign() will return -1 if the number is negative, check this
        if (Math.sign(balance) === -1) {
            return showToast('Insufficient Points', `You don\'t have enough points to redeem the <strong>${rewardList[key][0]}</strong>. You require an additional <strong>${Math.abs(balance)}</strong> point(s).`)
        }
    
        // User has enough funds to redeem the reward, show a modal to confirm the purchase.
        document.getElementById('redeemRewardBody').innerHTML = `
            You are about to redeem the <strong>${rewardList[key][0]}</strong> for <strong>${rewardList[key][2]}</strong> point(s).
            <br><br>
            <strong>Current Balance:</strong> ${points} point(s)
            <br>
            <strong>New Balance:</strong> ${balance} point(s)
            <br><br>`;

        document.getElementById('btn-redeem').setAttribute('onclick', `redeemReward('${key}')`);
        new bootstrap.Modal(document.getElementById('redeemRewardModal')).show();
    }
}


/**
 * Makes an API request to redeem the reward.
 * 
 * @param {String} key Identifier key for the reward item in the rewardsList
 */
async function redeemReward(key) {
    const { data } = await postRequest(`/action/redeem/?reward=${key}`);

    if (data.startsWith('ERROR:')) {
        return showToast('Redeem Error', `There was an error while redeeming your reward. Give the following error information to IT to help diagnose the issue: ${data.split('ERROR:')[1]}`);
    }

    await createAuditLog(`Redeemed the ${rewardList[key][0]} for ${rewardList[key][2]} points`, 'success');

    showToast('Redeem Reward', `Congratulations! You successfully redeemed the <strong>${rewardList[key][0]}</strong> for <strong>${rewardList[key][2]}</strong> points! Mr Vetrano will let you know how to collect your reward.`);
}