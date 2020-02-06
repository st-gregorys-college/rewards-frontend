//
//  dashboard_interface.js
//  St Gregory's College Wellbeing Application
//
//  Created by Cooper Beltrami on 01/01/2020
//  Copyright (c) 2020 Cooper Beltrami All Rights Reserved.
//

function loadInterface() {
  var div0 = document.createElement('DIV');
  div0.id = 'content';
  div0.style = 'display: none';
  document.body.appendChild(div0);

  var nav0 = document.createElement('NAV');
  nav0.className = 'navbar navbar-expand-lg navbar-light bg-white';
  nav0.style = 'margin-bottom: 10px';
  div0.appendChild(nav0);

  var img0 = document.createElement('IMG');
  img0.className = 'd-inline-block align-top';
  img0.style = 'margin-right: 10px';
  img0.width = 30;
  img0.height = 30;
  img0.src = '/assets/img/logo.png';
  nav0.appendChild(img0);

  var a0 = document.createElement('A');
  a0.className = 'navbar-brand';
  a0.innerText = 'Coin Dashboard';
  nav0.appendChild(a0);

  var button0 = document.createElement('BUTTON');
  button0.className = 'navbar-toggler';
  button0.type = 'button';
  button0.setAttribute('data-toggle', 'collapse');
  button0.setAttribute('data-target', '#navbarText');
  nav0.appendChild(button0);

  var span0 = document.createElement('SPAN');
  span0.className = 'navbar-toggler-icon';
  button0.appendChild(span0);

  var div100 = document.createElement('DIV');
  div100.className = 'collapse navbar-collapse';
  div100.id = 'navbarText';
  nav0.appendChild(div100);

  var ul0 = document.createElement('UL');
  ul0.className = 'navbar-nav mr-auto';
  div100.appendChild(ul0);

  var li0 = document.createElement('LI');
  li0.className = 'nav-item active';
  ul0.appendChild(li0);

  // var a1 = document.createElement('A');
  // a1.className = 'nav-link';
  // a1.innerText = 'Home';
  // a1.style = 'cursor: hand';
  // a1.setAttribute('href', 'index.html');
  // li0.appendChild(a1);

  var li1 = document.createElement('LI');
  li1.className = 'nav-item';
  ul0.appendChild(li1);

  // var a2 = document.createElement('A');
  // a2.className = 'nav-link';
  // a2.innerText = 'Admin Panel';
  // a2.id = 'admin-panel';
  // a2.style = 'cursor: hand';
  // a2.setAttribute('href', '/pages/admin/');
  // li1.appendChild(a2);

  var ul1 = document.createElement('UL');
  ul1.className = 'navbar-nav ml-auto';
  div100.appendChild(ul1);

  var li2 = document.createElement('LI');
  li2.className = 'nav-item';
  li2.style = 'padding-right: 8px;';
  ul1.appendChild(li2);

  var a100 = document.createElement('A');
  a100.className = 'd-inline-block align-top';
  a100.style = 'cursor: hand; text-align: center; background-color: lightgrey; border-radius: 0%;';
  a100.addEventListener('click', logout);
  li2.appendChild(a100);

  var div1 = document.createElement('DIV');
  div1.className = 'container-fluid container-properties text-dark';
  div1.style = 'margin-bottom: 25px';
  div0.appendChild(div1);

  var div2 = document.createElement('DIV');
  div2.className = 'row';
  div1.appendChild(div2);

  var div3 = document.createElement('DIV');
  div3.className = 'col';
  div2.appendChild(div3);

  var div4 = document.createElement('DIV');
  div4.className = 'card';
  div4.style = 'margin-top: 8px';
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
    div11.appendChild(div13);

    var a3 = document.createElement('A');
    a3.className = 'dropdown-item';
    a3.innerText = '+1';
    div13.appendChild(a3);
    a3.addEventListener('click', function() {
      modifyCoins(0);
    });

    var a4 = document.createElement('A');
    a4.className = 'dropdown-item';
    a4.innerText = '+5';
    div13.appendChild(a4);
    a4.addEventListener('click', function() {
      modifyCoins(1);
    });

    var a5 = document.createElement('A');
    a5.className = 'dropdown-item';
    a5.innerText = '+10';
    div13.appendChild(a5);
    a5.addEventListener('click', function() {
      modifyCoins(2);
    });

    var div14 = document.createElement('DIV');
    div14.className = 'dropdown-divider';
    div13.appendChild(div14);

    var a6 = document.createElement('A');
    a6.className = 'dropdown-item';
    a6.innerText = 'Other';
    div13.appendChild(a6);
    a6.addEventListener('click', function() {
      showCoinInput();
    });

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
    div21.id = 'reasonDropdownMenu';
    div20.appendChild(div21);

    // var a7 = document.createElement('A');
    // a7.className = 'dropdown-item';
    // a7.innerText = '';
    // a7.id = 'reason0';
    // div21.appendChild(a7);
    // a7.addEventListener('click', function() {
    //   modifyReasons(0);
    // });

    // var a8 = document.createElement('A');
    // a8.className = 'dropdown-item';
    // a8.innerText = '';
    // a8.id = 'reason1';
    // div21.appendChild(a8);
    // a8.addEventListener('click', function() {
    //   modifyReasons(1);
    // });

    // var a9 = document.createElement('A');
    // a9.className = 'dropdown-item';
    // a9.innerText = '';
    // a9.id = '';
    // div21.appendChild(a9);
    // a9.addEventListener('click', function() {
    //   modifyReasons(2);
    // });

    // var div22 = document.createElement('DIV');
    // div22.className = 'dropdown-divider';
    // div21.appendChild(div22);

    // var a10 = document.createElement('A');
    // a10.className = 'dropdown-item';
    // a10.innerText = 'Nil';
    // div21.appendChild(a10);
    // a10.addEventListener('click', function() {
    //   modifyReasons(3);
    // });

    // var a11 = document.createElement('A');
    // a11.className = 'dropdown-item';
    // a11.innerText = 'Other';
    // div21.appendChild(a11);
    // a11.addEventListener('click', showReasonInput);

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
  
  var script0 = document.createElement('SCRIPT');
  script0.src = 'assets/js/dashboard/events.js';
  document.body.appendChild(script0);
}



    
