//!  ------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

let positiveMeritValue = 0;
let pointModifiers = [0, 0, 0, 0, 0, 0];

firebase.database().ref('Items/PositiveMerit/Value').on('value', value => {
    positiveMeritValue = parseInt(value.val());
});

function getPointModifiers() {
	firebase.database().ref('Items/PointModifiers').on('value', pointMods => {
		pointMods.forEach(pointMod => {
			pointModifiers[pointMod.key.split('Year')[1] - 7] = pointMod.val();
		});

		//TODO: Move and refactor this function to when the admin page is loaded
		if (window.location.href.includes('/pages/administration')) {
			loadPointModifiers();
		}
	});
}

function getTime() {
    return new Date().getTime().toString();
}

function getYear() {
  return new Date().getFullYear().toString();
}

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

const convertTime12to24 = (time12h) => {
  const [time, modifier] = time12h.split(' ');
  let [hours, minutes] = time.split(':');

  if (hours === '12') hours = '00';
  if (modifier === 'PM') hours = parseInt(hours, 10) + 12;

  return `${hours}:${minutes}`;
}

function firstLetterUpperCase(phrase) {
  return phrase.toLowerCase().replace(/-/g, " ").split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}