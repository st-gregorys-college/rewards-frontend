//
//  interface.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function sizeInterface(containterHeight) {
  var div0 = document.getElementById('loginContainer');
  var divWidth = 520;
  var divHeight = containterHeight;

  var windowWidth = document.documentElement.clientWidth;
  var windowHeight = document.documentElement.clientHeight;
  div0.style = 'background-color: white; width: ' + divWidth + 'px; height: ' + divHeight + 'px; margin-left: ' + ((windowWidth / 2) - (divWidth / 2)) + 'px; margin-top: ' + ((windowHeight / 2) - (divHeight / 2)) + 'px;';
}