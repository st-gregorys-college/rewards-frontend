//!  ------------------------------------------------------------------------------------------
//!
//!  methods.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * Gets the current time in epoch format
 */
function getTime() {
    return Date.now();
}


/**
 * Gets the current year
 */
function getYear() {
  return new Date().getFullYear().toString();
}


/**
 * Sorts an object via a specified key either ascending or descending
 * 
 * @param {String} key The key that will be used to sort the array 
 * @param {String} order The order of the sorted array, asc or desc
 */
function sortArrayByKey(key, order = 'asc') {
    return function innerSort(a, b) {
      if (!a.hasOwnProperty(key) || !b.hasOwnProperty(key)) return 0;
  
      const varA = (typeof a[key] === 'string') ? a[key].toUpperCase() : a[key];
      const varB = (typeof b[key] === 'string') ? b[key].toUpperCase() : b[key];
  
      let comparison = 0;

      if (varA > varB) {
        comparison = 1;
      } else if (varA < varB) {
        comparison = -1;
      }

      return ((order === 'desc') ? (comparison * -1) : comparison)
    }
}


function writeToElement(elementID, text) {
    document.getElementById(elementID).innerHTML = text;
}


function showElement(elementID) {
    document.getElementById(elementID).style = 'display: block !important;';
}


function hideElement(elementID) {
    document.getElementById(elementID).style = 'display: none !important;';
}


function clickElement(elementID) {
    document.getElementById(elementID).click();
}


function setLocalStorageItem(key, value) {
    window.localStorage.setItem(key, value);
}


function removeLocalStorageItem(key) {
    window.localStorage.removeItem(key);
}


function getLocalStorageItem(key) {
    return window.localStorage.getItem(key)
}


function setAttribute(elementID, key, value) {
    document.getElementById(elementID).setAttribute(key, value);
}


function getAttribute(elementID, key) {
    return document.getElementById(elementID).getAttribute(key);
}


function disableInput(id) {
    document.getElementById(id).setAttribute('disabled', '');
}


function enableInput(id) {
    document.getElementById(id).removeAttribute('disabled');
}


function toggleButtonLoading(id) {
    const btn = document.getElementById(id);

    disableInput(id);

    // Button is not already loading,
    // toggle it to be loading
    if (btn.children.length === 0) {

        // Set a fixed width as the loader is smaller
        // than the text that was populated prior
        btn.style.width = btn.offsetWidth + 'px';

        btn.innerHTML = `
            <div class="spinner-border spinner-border-button"></div>
            <span class="hidden">${btn.innerText}</span>
        `;
    } else {

        // Button is loading and needs to be toggled
        const text = btn.querySelector('span').innerText;

        btn.style = '';
        btn.innerHTML = '';
        btn.innerText = text;

        enableInput(id);
    }
}


function studentProfileModalHandler() {
    const pageContent = document.querySelector('#page-content');
    const modal = document.createElement('div');

    modal.innerHTML = `
        <button id="studentProfileModalButton" class="hidden" data-bs-toggle="modal" data-bs-target="#studentProfileModal"></button>
        <div class="modal fade hidden" id="studentProfileModal">
            <div class="modal-dialog modal-xl modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4 class="modal-title"></h4>
                        <button class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">

                            <!-- User Info -->
                            <div class="col-12 col-md-4 mb-4">
                                <div class="row">
                                    <div class="col-12 col-md-3">
                                        <div class="profile-avatar"></div>
                                    </div>
                                    <div class="col-12 col-md-9">
                                        <div style="margin-left: 8px">
                                            <div class="profile-name fw-bold"></div>
                                            <div class="profile-badges"></div>

                                            <h5 class="mb-0 mt-3" style="font-size: 16px;">Points</h5>
                                            <div class="profile-points"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Logs -->
                            <div class="col-12 col-md-8">
                                <h4 class="mb-4 fw-bold">Recent Logs</h3>

                                <div class="table-responsive">
                                    <table class="table table-striped">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">User</th>
                                                <th scope="col">Reason</th>
                                                <th scope="col">Time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                            <tr></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-sm btn-primary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    pageContent.insertAdjacentElement('afterend', modal);
}



/**
 * Convert 24 hour time to 12 hour time
 * 
 * @param {String} time 24 hour time 
 * @returns 12 hour time
 */
function convertTime(time) {
    time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  
    if (time.length > 1) {
      time = time.slice(1);
      
      time[5] = + time[0] < 12 ? ' AM' : ' PM';
      time[0] = + time[0] % 12 || 12;
    }
    
    return time.join('');
}


/**
 * Determines if the current device is a mobile or not
 * 
 * @returns Is the device mobile
 */
function isMobile() {
    return isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}


/**
 * Make the first letter of each word in a string uppercase
 * 
 * @param {String} str Text 
 * @returns Text with first letter of each word uppercase
 */
function firstCase(str) {
    let splitStr = str.toLowerCase().split(' ');

    for (i = 0; i < splitStr.length; i++) {
        splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);     
    }
    
    return splitStr.join(' ');
}


/**
 * Test is a string is a valid email address
 * 
 * @param {String} email Email address to test 
 * @returns If email address is valid or not
 */
function validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    
    return re.test(email.toLowerCase());
}