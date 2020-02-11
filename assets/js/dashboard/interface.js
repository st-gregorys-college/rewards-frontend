//
//  dashboard_interface.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function loadPrivillegedInterface() {
  var div1 = document.createElement('DIV');
  div1.className = 'container-fluid container-properties text-dark';
  div1.style = 'margin-bottom: 25px';
  document.getElementById('content').appendChild(div1);

  var div2 = document.createElement('DIV');
  div2.className = 'row';
  div1.appendChild(div2);

  var div3 = document.createElement('DIV');
  div3.className = 'col';
  div2.appendChild(div3);

  var div4 = document.createElement('DIV');
  div4.className = 'card';
  div4.style = 'margin-left: 10px; margin-right: 10px; box-shadow: 0px 2px 10px grey';
  div3.appendChild(div4);

  var div5 = document.createElement('DIV');
  div5.className = 'card-body';
  div4.appendChild(div5);

  var h50 = document.createElement('H5');
  h50.className = 'card-title';
  h50.innerText = 'Student Search';
  div5.appendChild(h50);

  var p0 = document.createElement('P');
  p0.className = 'card-text';
  p0.innerText = 'Search for a student using their first name, last name or their student number.';
  div5.appendChild(p0);

  var div6 = document.createElement('DIV');
  div6.className = 'form-row align-items-center';
  div5.appendChild(div6);

  var div7 = document.createElement('DIV');
  div7.className = 'col';
  div6.appendChild(div7);

  var div8 = document.createElement('DIV');
  div8.className = 'input-group';
  div7.appendChild(div8);

  var input0 = document.createElement('INPUT');
  input0.className = 'form-control';
  input0.style = 'font-weight: bold';
  input0.type = 'text';
  input0.id = 'inputField';
  input0.placeholder = 'Student';
  input0.addEventListener('input', searchStudentData);
  div8.appendChild(input0);

  var p1 = document.createElement('P')
  p1.className = 'error';
  p1.id = 'error-text-search';
  p1.innerText = 'Undefined Error';
  div5.appendChild(p1);

  for (i = 0; i < 5; i++) {
    var div9 = document.createElement('DIV');
    div9.className = 'card collapse collapse-properties';
    div9.id = 'studentObject' + i;
    div9.style = 'display: none';
    div5.appendChild(div9);

    var div10 = document.createElement('DIV');
    div10.className = 'card-header';
    div10.style = 'font-size: 15px;';
    div10.id = 'studentName' + i;
    div9.appendChild(div10);

    var div11 = document.createElement('DIV');
    div11.className = 'card-body';
    div11.id = 'studentInformation' + i;
    div11.style = 'display: none';
    div9.appendChild(div11);

    var p3 = document.createElement('P');
    p3.className = 'card-text';
    p3.style = 'margin-bottom: 8px';
    p3.innerText = 'Coin Modifications:';
    div11.appendChild(p3);

    var div12 = document.createElement('DIV');
    div12.className = 'dropdown';
    div11.appendChild(div12);

    var button2 = document.createElement('BUTTON');
    button2.className = 'btn btn-primary dropdown-toggle';
    button2.type = 'button';
    button2.id = 'coinDropDown' + i;
    button2.setAttribute('data-toggle', 'dropdown');
    button2.innerText = 'Coin Selection';
    div11.appendChild(button2);

    // Menu items are appended below
    var div13 = document.createElement('DIV');
    div13.className = 'dropdown-menu';
    div13.id = 'coinDropdownMenu' + i;
    div11.appendChild(div13);

    var div15 = document.createElement('DIV');
    div15.className = 'input-properties';
    div15.id = 'coinDisplayInput' + i;
    div15.style = 'display: none';
    div11.appendChild(div15);

    var div16 = document.createElement('DIV');
    div16.className = 'input-group mb-2';
    div15.appendChild(div16);

    var div17 = document.createElement('DIV');
    div17.className = 'input-group-prepend';
    div16.appendChild(div17);

    var div18 = document.createElement('DIV');
    div18.className = 'input-group-text';
    div18.innerText = '+';
    div17.appendChild(div18);

    var input1 = document.createElement('INPUT');
    input1.type = 'text';
    input1.className = 'form-control';
    input1.id = 'coinInput' + i;
    input1.style = 'boarder-width: 1px; boarder-color: lightgrey; text-align: left; cursor: text;';
    input1.placeholder = 'Other...';
    div16.appendChild(input1);

    var div19 = document.createElement('DIV');
    div19.style = 'padding-top: 15px';
    div11.appendChild(div19);

    var p4 = document.createElement('P');
    p4.style = 'margin-bottom: 5px';
    p4.className = 'card-text';
    p4.innerText = 'Reason Modification:';
    div19.appendChild(p4);

    var div20 = document.createElement('DIV');
    div20.style = 'dropdown';
    div19.appendChild(div20);

    var button3 = document.createElement('BUTTON');
    button3.className = 'btn btn-primary dropdown-toggle';
    button3.type = 'button';
    button3.id = 'reasonDropDown' + i;
    button3.setAttribute('data-toggle', 'dropdown');
    button3.innerText = 'Reason Selection'
    div20.appendChild(button3);

    var div21 = document.createElement('DIV');
    div21.className = 'dropdown-menu';
    div21.id = 'reasonDropdownMenu' + i;
    div20.appendChild(div21);

    var input2 = document.createElement('INPUT');
    input2.className = 'form-control input-reason input-properties';
    input2.type = 'text';
    input2.id = 'reasonField' + i;
    input2.placeholder = 'Other...';
    input2.style = 'display: none';
    div19.appendChild(input2);

    var button4 = document.createElement('BUTTON');
    button4.className = 'btn btn-success btn-save';
    button4.style = 'margin-top: 15px';
    button4.id = 'save' + i;
    button4.innerText = 'Save';
    div19.appendChild(button4);
    button4.addEventListener('click', function() {
      updateStudentData(this.id);
    });

    var p5 = document.createElement('P');
    p5.className = 'error';
    p5.id = 'error-text-save';
    p5.innerText = 'Undefined Error';
    div19.appendChild(p5);
  }
  

  // Load QR Code Interface
  var div4 = document.createElement('DIV');
  div4.className = 'card';
  div4.style = 'margin-left: 10px; margin-right: 10px; box-shadow: 0px 2px 10px grey; margin-top: 20px;';
  div3.appendChild(div4);

  var div5 = document.createElement('DIV');
  div5.className = 'card-body';
  div4.appendChild(div5);

  var h50 = document.createElement('H5');
  h50.className = 'card-title';
  h50.innerText = 'QR Search';
  div5.appendChild(h50);

  var p0 = document.createElement('P');
  p0.className = 'card-text';
  p0.innerText = 'Search for a student by scanning the QR code placed on a students ID card.';
  div5.appendChild(p0);

  var div6 = document.createElement('DIV');
  div6.className = 'form-row align-items-center';
  div5.appendChild(div6);

  var div7 = document.createElement('DIV');
  div7.className = 'col';
  div6.appendChild(div7);

  var div8 = document.createElement('DIV');
  div8.className = 'input-group';
  div7.appendChild(div8);

  var button0 = document.createElement('BUTTON');
  button0.className = 'btn btn-primary';
  button0.innerText = 'Scan';
  button0.addEventListener('click', function() {
    alert('Your too quick! This feature is not developed yet, please check back later.')
  });
  div8.appendChild(button0);

  var p1 = document.createElement('P')
  p1.className = 'error';
  p1.id = 'error-text-search';
  p1.innerText = 'Undefined Error';
  div5.appendChild(p1);

  // Load Scripts
  var script0 = document.createElement('SCRIPT');
  script0.src = 'assets/js/dashboard/events.js';
  document.body.appendChild(script0);
}

function loadStudentInterface() {
  // Load student interface
  var div1 = document.createElement('DIV');
  div1.className = 'container-fluid container-properties text-dark';
  div1.style = 'margin-bottom: 25px';
  document.getElementById('content').appendChild(div1);

  var div2 = document.createElement('DIV');
  div2.className = 'row';
  div1.appendChild(div2);

  var div3 = document.createElement('DIV');
  div3.className = 'col';
  div2.appendChild(div3);

  var div4 = document.createElement('DIV');
  div4.className = 'card';
  div4.style = 'margin-left: 10px; margin-right: 10px; box-shadow: 0px 2px 10px grey';
  div3.appendChild(div4);

  var div5 = document.createElement('DIV');
  div5.className = 'card-body';
  div4.appendChild(div5);

  var h50 = document.createElement('H5');
  h50.className = 'card-title';
  h50.innerText = 'Student Dashboard';
  div5.appendChild(h50);

  var p0 = document.createElement('P');
  p0.className = 'card-text';
  p0.innerText = 'Woah, hold on! The student interface is not yet developed, coding takes time. Please check back again later or pester Cooper about coding faster. :)';
  div5.appendChild(p0);
}



    
