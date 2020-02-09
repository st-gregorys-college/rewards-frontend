//
//  reason_dropdown.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 9/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var reasonQuery = firebase.database().ref('Reasons/');

function getReasons() {
    var reasonData = [];
    var index = 0;

    // Get reason from database
    reasonQuery.once('value', function(snapshot) {        
        snapshot.forEach(function(childSnapshot) {
            reasonData.push(childSnapshot.val());
            index++;
        });

        // Load Reasons into Dropdown
        populateReasonDropdown(reasonData, index);
    });
}

function populateReasonDropdown(reasonData, index) {
    for (studentIndex = 0; studentIndex < 5; studentIndex++) {
        for (i = 0; i < index; i++) {
            var a = document.createElement('A');
            a.className = 'dropdown-item';
            a.innerText = reasonData[i];
            a.id = 'reasonItem' + i;
            document.getElementById('reasonDropdownMenu' + studentIndex).appendChild(a);
            a.addEventListener('click', function() {
                for (i = 0; i < 5; i++) {
                    document.getElementById('reasonField' + i).style = 'display: none';
                    document.getElementById('reasonDropDown' + i).innerText = "Reason: " + reasonData[this.id.replace('reasonItem', '')];
                }
            })
        }
    }
    populateOtherReasons();
}

function populateOtherReasons() {
    for (i = 0; i < 5; i++) {
        var div0 = document.createElement('DIV');
        div0.className = 'dropdown-divider';
        document.getElementById('reasonDropdownMenu' + i).appendChild(div0);

        var a1 = document.createElement('A');
        a1.className = 'dropdown-item';
        a1.innerText = 'Other';
        document.getElementById('reasonDropdownMenu' + i).appendChild(a1);
        a1.addEventListener('click', function() {
            showReasonInput();
        })
    }
}