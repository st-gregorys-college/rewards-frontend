//
//  dashboard_interface.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function loadPrivilegedInterface() {
  for (i = 0; i < 5; i++) {
    var div9 = document.createElement('DIV');
    div9.className = 'card collapse collapse-properties';
    div9.id = 'studentObject' + i;
    div9.style = 'display: none';
    document.getElementById('cardPanel').appendChild(div9);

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

    var script0 = document.createElement('SCRIPT');
    script0.src = '/assets/js/dashboard/events.js';
    document.body.appendChild(script0)
  }
}

function checkInterfaceSize() {
  // Reset before checking
  document.getElementById('QRSectionGrid').style = "display: block";
  document.getElementById('QRSection').style = "display: none";
  document.getElementById('searchGrid').className = "col-8";
  document.getElementById('QRGrid').className = "col-4";
   

  if( /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ) {
    document.getElementById('QRSectionGrid').style = "display: none";
    document.getElementById('QRSection').style = "display: block";
    document.getElementById('searchGrid').className = "col-12";
    document.getElementById('QRGrid').className = "col";
   }
}