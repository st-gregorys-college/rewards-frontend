//
//  reasons.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cristian Lustri on 05/02/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

var database = firebase.database();
var reasonQuery = firebase.database().ref('Reasons1/')

function postCoinReason(){
    reasonQuery.push(document.getElementById("reasonData").value)

}
