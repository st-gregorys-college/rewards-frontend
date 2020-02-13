//
//  interface.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function loadInterface() {
  const bodyNode = document.body;

  while (bodyNode.firstChild) {
    bodyNode.removeChild(bodyNode.firstChild);
  }

  var div0 = document.createElement('DIV');
  var divWidth = 520;
  // Two buttons = 396
  var divHeight = 535;
  var windowWidth = document.documentElement.clientWidth;
  var windowHeight = document.documentElement.clientHeight;
  div0.style = 'background-color: white; width: ' + divWidth + 'px; height: ' + divHeight + 'px; margin-left: ' + ((windowWidth / 2) - (divWidth / 2)) + 'px; margin-top: ' + ((windowHeight / 2) - (divHeight / 2)) + 'px;';
  div0.className = 'container';
  bodyNode.appendChild(div0);

  var div1 = document.createElement('DIV');
  div1.style = 'padding: 40px 40px 30px 40px';
  div0.appendChild(div1);

  var div2 = document.createElement('DIV');
  div2.style = 'text-align: center';
  div1.appendChild(div2);

  var img0 = document.createElement('IMG');
  img0.style = 'height: 115px; width: auto;';
  img0.src = '../../assets/img/logo.png';
  div2.appendChild(img0);

  var h30 = document.createElement('H3');
  h30.style = 'margin-top: 35px;'
  h30.innerText = 'St Greg\'s Rewards Login';
  div1.appendChild(h30);

  var input0 = document.createElement('INPUT');
  input0.type = 'user';
  input0.placeholder = 'User Name...';
  input0.id = 'userField';
  input0.addEventListener('keyup', function(event) {
    if (event.keyCode === 13) {
      login();
    }
  });
  div1.appendChild(input0);

  var input1 = document.createElement('INPUT');
  input1.type = 'password';
  input1.placeholder = 'Password...';
  input1.id = 'passwordField';
  input1.addEventListener('keyup', function(event) {
    if (event.keyCode === 13) {
      login();
    }
  });
  div1.appendChild(input1);

  // var button0 = document.createElement('BUTTON');
  // button0.className = 'disabled';
  // button0.innerText = 'Local Login';
  // button0.id = 'login';
  // button0.addEventListener('click', login);
  // div1.appendChild(button0);

  var button1 = document.createElement('BUTTON');
  // button1.className = 'disabled';
  button1.innerText = 'Alternate Sign In';
  button1.id = 'login';
  button1.addEventListener('click', function() {
    // alert('This feature has been intentionally disabled. Please use the Microsoft sign in method.')
    login();
  });
  div1.appendChild(button1);

  var img1 = document.createElement('IMG');
  img1.style = 'height: auto; width: auto; margin-left: auto; margin-right: auto';
  img1.src = '../../assets/img/microsoft_signin.png';
  img1.addEventListener('click', loginWithMicrosoft);
  div1.appendChild(img1);

  var p0 = document.createElement('P');
  p0.className = 'error-red';
  p0.id = 'error';
  div1.appendChild(p0);
}
