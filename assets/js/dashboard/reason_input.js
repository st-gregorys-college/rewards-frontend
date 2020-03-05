//
//  reason_input.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 9/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var reasonQuery = firebase.database().ref('Items/Reasons');

function postReason() {
    document.getElementById('incorrect-input-error').style = 'display: none';

    if (document.getElementById('reasonItemInput').value == '') {
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: red;';
        document.getElementById('incorrect-input-error').innerText = 'Please enter a reason input';
    }else{
        reasonQuery.push(document.getElementById('reasonItemInput').value);
        document.getElementById('incorrect-input-error').style = 'display: block; margin-bottom: 0px; color: green;';
        document.getElementById('incorrect-input-error').innerText = 'Successfully added a new reason item';
        document.getElementById('reasonItemInput').value = '';
    }
}