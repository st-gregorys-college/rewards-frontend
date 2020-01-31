//
//  elements.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 08/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function showError(color, message) {
  document.getElementById('error').className = 'message-' + color;
  document.getElementById('error').innerText = message;
  document.getElementById('error').style = 'display: block';
}

function hideError() {
  document.getElementById('error').style = 'display: none';
}
