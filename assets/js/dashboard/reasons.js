//
//  reasons.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cristian Lustri on 05/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();

var reasonQuery = firebase.database().ref('Reasons/')



function coinReasons() {
    var index = 0;
    var reasonData = [];

    reasonQuery.once('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {                  
        reasonData[index] = childSnapshot.val()

        index++;
        });
    })
        var reasonData1 = document.getElementById("reasonData").value
        firebase.database.ref("Reasons/").set("Reason" + index)({
            value: reasonData1
        })
}
