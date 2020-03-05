//
//  coin_input.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 9/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var coinQuery = firebase.database().ref('Items/Points');

function postCoin() {
    document.getElementById('incorrect-input-error').style = 'display: none';

    if (document.getElementById('coinItemInput').value == '') {
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: red;';
        document.getElementById('incorrect-input-error').innerText = 'Please enter a coin input';
    }else{
        coinQuery.push(document.getElementById('coinItemInput').value);
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: green;';
        document.getElementById('incorrect-input-error').innerText = 'Successfully added a new coin item';
        document.getElementById('coinItemInput').value = '';
    }
}