//!  ------------------------------------------------------------------------------------------
//!
//!  rewards.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

var selectedReward
var selectedRewardPoints

if (isUserStudent(getUser())){
    var x = document.getElementsByClassName("btn-redeem");
    var i;
    for (i = 0; i < x.length; i++) {
        x[i].style.display = 'block';
    }
}

function redeemReward(rewardsPoints, reward) {
    selectedReward = reward
    selectedRewardPoints = rewardsPoints
    var currentPoints = 0

    database.ref('Users/Students/').child(getUser(false)).once('value', function(snapshot) {
          currentPoints = snapshot.val().Points
    })

    if (currentPoints >= rewardsPoints) {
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
    try {
        Email.send({
            SecureToken : "1de1347d-5eef-4a20-a462-d02f14d25f51",
            To : 'bvetrano@stgregs.nsw.edu.au',
            From : "rewards@stgregs.nsw.edu.au",
            Subject : `${getUserName()} has redeemed a reward!`,
            Body : `Hi Mr Vetrano,</br>
            </br>
            <strong>${getUserName()} (${getUser()})</strong> has redeemed the reward <strong>${selectedReward}</strong>.</br></br>
            Let them know when you have actioned their request. </br>
            <a href="mailto:${getUser()}@stgregs.nsw.edu.au">${getUser()}@stgregs.nsw.edu.au</a></br>
            </br>
            St Greg's Rewards</br>
            <a href="rewards.stgregs.nsw.edu.au">St Greg's Rewards</a>`
        }).then(
          console.log('Email sent!')
        )
    
        // Update user points - take away user 
        firebase.database().ref(`Users/Students/${getUser()}`).once('value', snapshot => {
            newPointsValue = snapshot.val().Points - selectedRewardPoints
            firebase.database().ref(`Users/Students/${getUser()}`).update({
                Points: newPointsValue
            })
        })

        document.getElementById('successAlert').style.display = "block"

    } catch (error) {
        document.getElementById('failureAlert').style.display = "block"
        console.log(error)
    }
}

var storageRef = firebase.storage().ref()
storageRef.child('rewards-images/headphones.png').getDownloadURL().then(function(url) {
    // Or inserted into an <img> element:
    var img = document.getElementById('reward-headphones');
    img.setAttribute('src', url)
  }).catch(function(error) {
    // Handle any errors
});



// var field = document.getElementById('reward-headphones')
// field.src = url
// += `<img class="rewards-images" url="${headphones}">`
// document.querySelector('src')