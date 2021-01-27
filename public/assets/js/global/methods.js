//!  ------------------------------------------------------------------------------------------
//!
//!  methods.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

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

function setElementAttribute(elementID, key, value) {
    document.getElementById(elementID).setAttribute(key, value);
}

function getElementAttribute(elementID, key) {
    return document.getElementById(elementID).getAttribute(key);
}

function convertTime(time) {
    time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  
    if (time.length > 1) {
      time = time.slice(1);
      
      time[5] = + time[0] < 12 ? ' AM' : ' PM';
      time[0] = + time[0] % 12 || 12;
    }
    
    return time.join('');
}