//
//  update.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function updateStudentData(id) {
  var database = firebase.database();

  var coins = 0;
  var index = id.replace('save', '');
  var coinReference = database.ref('Students/').child(studentData[index][2]);
  var reasonReference = database.ref('Incidents/').child(studentData[index][2]).child('/Positive/');
  
  if (document.getElementById('coinDropDown' + index).innerText == 'Coin Selection' || document.getElementById('reasonDropDown' + index).innerText == 'Reason Selection') {
    alert('Please enter the required information before submitting the form');
  }else{    
    coinReference.once('value', function(snapshot) {
      if (document.getElementById('coinDropDown' + index).innerText == 'Other') {
        if(document.getElementById('coinInput' + index).value.length == 0){
          alert("Please fill in all required fields")
        }else{
          coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinInput' + index).value, 10);
          coinReference.update({'Coins': coins});
        }
    
      }else{
        coins = parseInt(snapshot.child('Coins').val(), 10) + parseInt(document.getElementById('coinDropDown' + index).innerText.replace('Coins: +', ''), 10);
        coinReference.update({'Coins': coins});
      }
    });

    var reason = '';
    var teacher = 'Teacher Placeholder';

    if (document.getElementById('reasonDropDown' + index).innerText == 'Other') {
      if(document.getElementById('reasonField' + index).value.length == 0) {
        console.log("empty")
         alert("Please fill in all required fields")
      }else{
        reason = document.getElementById('reasonField' + index).value;
      }
      
    }else{
      reason = document.getElementById('reasonDropDown' + index).innerText;
    }

    // TODO: Replace with a proper function which returns the part of the date requried for this function to operate
    var time = new Date();
    time = time.toString().replace('GMT+1100 (Australian Eastern Daylight Time)', '')

    var newPushRequest = reasonReference.push();

    newPushRequest.set({
      Reason: reason,
      TimeDate: time,
      RecordedBy: teacher
    });

    document.getElementById('error-text-save').style = 'display: block';
    document.getElementById('error-text-save').innerText = 'Changes made successfully!';
  }
}