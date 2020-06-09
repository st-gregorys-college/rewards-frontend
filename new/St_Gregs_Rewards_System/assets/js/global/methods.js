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
    window.location.href = '/';
}