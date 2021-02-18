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

 /**
 * Gets and returns a list of all students and sorts them based
 * on the parameters passed.
 * @param {String} key The key used to order the object of students
 * @param {String} order Either ascending or descending order
 * @param {Number} year Year group of students to return
 * @returns {Array} Sorted array of all students
 */
async function getStudents(key, order, year) {
    let tempStudents = null;

    // If a year group is specified, specify the students to return
    if (year) {
        tempStudents = await firebase.database().ref('/Users/').orderByChild('YearGroup').equalTo(year.toString()).once('value');
    } else {
        tempStudents = await firebase.database().ref('/Users/').once('value');
    }

    if (!tempStudents) return; // Ensure there are students

    let students = [];

    tempStudents.forEach(student => {
        const name = student.val().Name.toLowerCase();

        students.push({
            FirstName: name.split(' ')[0],
            LastName: name.substring(name.indexOf(' ')).replace(/\s/g, ''),
            ...student.val(),
        });
    });

    return students.sort(sortArrayByKey(key || 'LastName', order || 'asc'));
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

function isMobile() {
    return isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

function firstCase(str) {
    var splitStr = str.toLowerCase().split(' ');
    for (var i = 0; i < splitStr.length; i++) {
        // You do not need to check if i is larger than splitStr length, as your for does that for you
        // Assign it back to the array
        splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);     
    }
    // Directly return the joined string
    return splitStr.join(' ');
}