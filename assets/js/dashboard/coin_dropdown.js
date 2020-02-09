//
//  coin_dropdown.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 9/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var coinQuery = firebase.database().ref('Coins/');

function getCoins() {
    var coinData = [];
    var index = 0;

    coinQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            coinData.push(childSnapshot.val());
            index++;
        });

        // Load coins into dropdown
        populateCoinDropdown(coinData, index);
    });
}

function populateCoinDropdown(coinData, index) {
    for (studentIndex = 0; studentIndex < 5; studentIndex++) {
        for (i = 0; i < index; i++) {
            var a = document.createElement('A');
            a.className = 'dropdown-item';
            a.innerText = '+' + coinData[i];
            a.id = 'coinItem' + i;
            document.getElementById('coinDropdownMenu' + studentIndex).appendChild(a);
            a.addEventListener('click', function() {
                for (i = 0; i < 5; i++) {
                    document.getElementById('coinDisplayInput' + i).style = 'display: none';
                document.getElementById('coinDropDown' + i).innerText = "Coins: +" + coinData[this.id.replace('coinItem', '')];
                }
            });
        }
    }
    populateOtherCoins();
}

function populateOtherCoins() {
    for (i = 0; i < 5; i++) {
        var div = document.createElement('DIV');
        div.className = 'dropdown-divider';
        document.getElementById('coinDropdownMenu' + i).appendChild(div);

        var a1 = document.createElement('A');
        a1.className = 'dropdown-item';
        a1.innerText = 'Other';
        document.getElementById('coinDropdownMenu' + i).appendChild(a1);
        a1.addEventListener('click', function() {
            showCoinInput();
        });
    }
}