//
//  dropdown.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cristian Lustri on 31/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();
var reasonQuery = firebase.database().ref('Reasons/')
var coinQuery = firebase.database().ref('Coins/')

function getReasons() {
 var index = 0;

    reasonQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {                  
        
            // Add reasons into dropdown
            fillDropdown(childSnapshot.val(), index);

            index++;
        });
    })

    var a6 = document.createElement('A');
    a6.className = 'dropdown-item';
    a6.innerText = 'Other';
    document.getElementById('reasonDropdownMenu').appendChild(a6);
    // a6.addEventListener('click', function() {
    //   showCoinInput();
    // });
}

function fillDropdown(dropdownReason, index) {
    var a = document.createElement('A');
    a.className = 'dropdown-item';
    a.innerText = dropdownReason;
    a.id = "reasonItem" + index;
    document.getElementById('reasonDropdownMenu').appendChild(a);
}

// function getReasons2(){
//     var index = 0;
//     var coinData = [];

//     coinQuery.once('value', function(snapshot){
//         snapshot.forEach(function(childSnapshot){                  
//         coinData[index] = childSnapshot.val()
//         index++;
//         });
//     })

//     console.log(coinData)
// }