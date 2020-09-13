//!  ------------------------------------------------------------------------------------------
//!
//!  methods.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function writeToElement(elementID, text) {
    document.getElementById(elementID).innerHTML = text;
}

function showElement(elementID) {
    document.getElementById(elementID).style = 'display: block';
}

function hideElement(elementID) {
    document.getElementById(elementID).style = 'display: none';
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

function getWindowTitle() {
    return document.title;
}

function setElementAttribute(elementID, key, value) {
    document.getElementById(elementID).setAttribute(key, value);
}

function clearInputValue(elementID) {
    document.getElementById(elementID).value = '';
}

function refreshPage() {
    window.location.href = './';
}

function convertTime(time) {
    // Check correct time format and split into components
    time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  
    if (time.length > 1) {
      time = time.slice(1);  // Remove full string match value
      
      time[5] = + time[0] < 12 ? ' AM' : ' PM'; // Set AM/PM
      time[0] = + time[0] % 12 || 12; // Adjust hours
    }
    
    return time.join (''); // return adjusted time or original string
  }