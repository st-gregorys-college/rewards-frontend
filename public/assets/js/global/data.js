//!  ------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var positiveMeritWorth = 0;

firebase.database().ref('Items/PositiveMerit/Value').on('value', meritValue => {
    positiveMeritWorth = parseInt(meritValue.val());
});

var pointModifiers = [0, 0, 0, 0, 0, 0];

function getPointModifiers() {
  firebase.database().ref('Items/PointModifiers').on('value', snapshot => {
    pointModifiers[0] = parseInt(snapshot.val().Year7);
    pointModifiers[1] = parseInt(snapshot.val().Year8);
    pointModifiers[2] = parseInt(snapshot.val().Year9);
    pointModifiers[3] = parseInt(snapshot.val().Year10);
    pointModifiers[4] = parseInt(snapshot.val().Year11);
    pointModifiers[5] = parseInt(snapshot.val().Year12);

    console.log(pointModifiers);

    if (window.location.href.includes('/pages/administration')) {
      loadPointModifiers();
    }
  });
}

function getDate() {
    return new Date().toString().substring(0, 24);
}

function getYear() {
  return new Date().getFullYear();
}

function sortArrayByKey(key, order = 'asc') {
    return function innerSort(a, b) {
      if (!a.hasOwnProperty(key) || !b.hasOwnProperty(key)) {
        return 0;
      }
  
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

  if (hours === '12') {
    hours = '00';
  }

  if (modifier === 'PM') {
    hours = parseInt(hours, 10) + 12;
  }

  return `${hours}:${minutes}`;
}

function firstLetterUpperCase(phrase) {
  return phrase.toLowerCase().replace(/-/g, " ").split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function synchroniseTotalPointsAndYearPoints() {
  firebase.database().ref('Users/Students').once('value', snapshot => {
    snapshot.forEach(student => {
      var studentNumber = student.val().StudentNumber;
      var totalPoints = student.val().TotalPoints;
  
      firebase.database().ref(`Users/Students/${studentNumber}/`).update({
        [getYear()]: totalPoints
      });
    });
  });
}

function getCurrentYearsTopTen() {
  firebase.database().ref('Users/Students').orderByChild(getYear().toString()).limitToLast(10).once('value', snapshot => {
    var topTenStudents = [];
    var index = 9;

    snapshot.forEach(student => {
      topTenStudents[index] = {Name: student.val().Name, Points: student.val()[getYear()], Year: student.val().YearGroup, StudentNumber: student.val().StudentNumber};

      index--;
    });

    topTenStudents.sort(sortArrayByKey(getYear()));

    console.log(topTenStudents);
  });
}