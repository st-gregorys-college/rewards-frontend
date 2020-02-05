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

function getReasons(){
    var index = 0;
    var reasonData = [];

    reasonQuery.once('value', function(snapshot){
        snapshot.forEach(function(childSnapshot){                  
        reasonData[index] = childSnapshot.val()
        index++;
        });
    })
   return reasonData
}

function fillDropdown(theArray){    
    for (i = 0; i < theArray.length; i++){
        var ii = theArray[i];
        
        document.getElementById('reasonDropDown' + i).innerText = ii;        
    }
}

function getReasons2(){
    var index = 0;
    var coinData = [];

    coinQuery.once('value', function(snapshot){
        snapshot.forEach(function(childSnapshot){                  
        coinData[index] = childSnapshot.val()
        index++;
        });
    })

    console.log(coinData)
}