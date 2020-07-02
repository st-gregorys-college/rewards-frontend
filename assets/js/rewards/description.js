//!  ------------------------------------------------------------------------------------------
//!
//!  description.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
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

function firstLetterUpperCase(phrase) {
    return phrase.toLowerCase().replace(/-/g, " ").split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}