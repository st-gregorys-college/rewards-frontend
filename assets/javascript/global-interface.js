//!  ------------------------------------------------------------------------------------------
//!
//!  global-interface.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function displayUserPoints() {
  if (isUserStudent(getUser())) {
    // Student points
    database.ref('Users/Students/').child(getUser()).on('value', function(snapshot) {
      var points = snapshot.val().Points
      
      writeToElement('userPoints', `Points: ${points}`)

      hideElement(`navbar-loader`)
      showElement(`navbar-underline`)
    })
  } else {

    // Check administrators and staff
    database.ref('Users/Staff').child(getUser()).on('value', function(snapshot) {
      if (snapshot.child('isAdministrator').val() == true) {
        writeToElement('userPoints', 'Administrator')
      } else if (snapshot.child('isAdministrator').val() == false) {
        writeToElement('userPoints', 'Staff')
      }

      hideElement(`navbar-loader`)
      showElement(`navbar-underline`)
    })
  }
}

function loadAvatar() {
  var firstInitial = getLocalStorageItem('userFirst').charAt(0).toUpperCase()
  var lastInitial = getLocalStorageItem('userLast').charAt(0).toUpperCase()
  var email = getLocalStorageItem('userEmail').toUpperCase()

  if (isUserStudent(getUser())) {
    writeToElement('avatarInitials', firstInitial + lastInitial)
  } else {
    writeToElement('avatarInitials', email.charAt(0) + email.charAt(1))
  }
}

function showAdminLink() {
    showElement(`admin-link`)
}

function getSchoolTopTen() {
    database.ref('Users/Students/').orderByChild('Points').limitToLast(10).on('value', function(snapshot) {
      var index = 10
      var zeroIndex = 0
      
      for (i = 1; i < 11; i++) {
        showElement(`top10InCohortUI-${i}`)
      }
      
      showElement(`top-ten-year`)
  
      snapshot.forEach(function(childSnapshot) {
        if (childSnapshot.val().Points != 0) {
          document.getElementById(`top10InCohort-${index}-Name`).innerHTML = `<strong style="padding-right: 5px;">${index}.</strong> ${childSnapshot.child('Name').val()}`
          document.getElementById(`top10InCohort-${index}-Year`).innerText = `${childSnapshot.child('YearGroup').val()}`
          document.getElementById(`top10InCohort-${index}-Points`).innerText = `${childSnapshot.child('Points').val()}`
        } else {
          zeroIndex++
        }
  
        index --
      })

      if (zeroIndex >= 10) {
        showElement('schoolTopTen-subHeading')
        hideElement('last10PointsHeadings')

      }else{
        hideElement('schoolTopTen-subHeading')
        showElement('last10PointsHeadings')
      }
      
      showElement('cohortSelectionDropdown')
      hideElement('schoolTopTen-Loader')
    })
}

// function getYearGroupTotals() {

//     database.ref('Users/Students/').on('value', function(snapshot) {
//       var year0Totals = 0, year1Totals = 0, year2Totals = 0, year3Totals = 0, year4Totals = 0, year5Totals = 0
//       ,year6Totals = 0, year7Totals = 0, year8Totals = 0, year9Totals = 0, year10Totals = 0, year11Totals = 0, year12Totals = 0
  
//         snapshot.forEach(function(childSnapshot) {
//             switch(childSnapshot.child("YearGroup").val()){
//               case "K": 
//                 year0Totals += childSnapshot.child("Points").val();
//                 break;
//               case "1": 
//                 year1Totals += childSnapshot.child("Points").val();
//                 break;
//               case "2": 
//                 year2Totals += childSnapshot.child("Points").val();
//                 break;
//               case "3": 
//                 year3Totals += childSnapshot.child("Points").val();
//                 break;
//               case "4": 
//                 year4Totals += childSnapshot.child("Points").val();
//                 break;
//               case "5": 
//                 year5Totals += childSnapshot.child("Points").val();
//                 break;
//               case "6": 
//                 year6Totals += childSnapshot.child("Points").val();
//                 break;a
//               case "7": 
//                 year7Totals += childSnapshot.child("Points").val();
//                 break;
//               case "8": 
//                 year8Totals += childSnapshot.child("Points").val();
//                 break;
//               case "9":
//                 year9Totals += childSnapshot.child("Points").val();
//                 break;
//               case "10":
//                 year10Totals += childSnapshot.child("Points").val();
//                 break;
//               case "11":
//                 year11Totals += childSnapshot.child("Points").val();
//                 break;
//               case "12":
//                 year12Totals += childSnapshot.child("Points").val();
//                 break;
//               default:
//                 console.log(`From Cohort Top Ten Function. Year group of current user is: ${childSnapshot.child("YearGroup").val()}`)
//             }
//         })
        

        
//         generateYearTotalsChart([year0Totals,year1Totals,year2Totals,year3Totals,year4Totals,year5Totals,year6Totals,year7Totals,year8Totals,year9Totals,year10Totals,year11Totals,year12Totals])
//         document.getElementById('yearTotalsChart').style.display = 'flex'
//         hideElement('yearGroupTotals-Loader')
//         hideElement('stageChallengeTotals-Loader')
//         document.getElementById('stageChallengeChart').style.display = 'flex'

//         writeToElement('year0Points', `<strong>Kindy:</strong> ${year0Totals}`)
//         writeToElement('year1Points', `<strong>Year 1:</strong> ${year1Totals}`)
//         writeToElement('year2Points', `<strong>Year 2:</strong> ${year2Totals}`)
//         writeToElement('year3Points', `<strong>Year 3:</strong> ${year3Totals}`)
//         writeToElement('year4Points', `<strong>Year 4:</strong> ${year4Totals}`)
//         writeToElement('year5Points', `<strong>Year 5:</strong> ${year5Totals}`)
//         writeToElement('year6Points', `<strong>Year 6:</strong> ${year6Totals}`)
//         writeToElement('year7Points', `<strong>Year 7:</strong> ${year7Totals}`)
//         writeToElement('year8Points', `<strong>Year 8:</strong> ${year8Totals}`)
//         writeToElement('year9Points', `<strong>Year 9:</strong> ${year9Totals}`)
//         writeToElement('year10Points', `<strong>Year 10:</strong> ${year10Totals}`)
//         writeToElement('year11Points', `<strong>Year 11:</strong> ${year11Totals}`)
//         writeToElement('year12Points', `<strong>Year 12:</strong> ${year12Totals}`)


//     })

//     // Generate Stage Challenge Chart
// var ctx = document.getElementById('stageChallengeChart').getContext('2d');

// var stageChart = new Chart(ctx, {
//     // The type of chart we want to create
//     type: 'bar',

//     // The data for our dataset
//     data: {
//         labels: ["Year 11", "Year 12"],
//         datasets: [{
//             label: '',
//             backgroundColor: 'rgba(123, 180, 223, 0.6)',
//             borderColor: 'rgb(130,0,36)',
//             pointBackgroundColor:  'rgb(238, 179, 20)',
//             borderWidth: '2',
//             data: [12,11]
//         }]
//     },

//     // Configuration options go here
//     options: {
//         responsive: true,
//         maintainAspectRatio: false,
        
//         legend: {
//             display: false,
//         },
//         elements: {
//             point: {
//                 backgroundColor: 'rgba(126, 0, 1, 1)'
//             }
//         },
//         scales: {
//           xAxes: [{
//             gridLines: {
//               display: false,
//             }
//           }],
//           yAxes: [{
//             gridLines: {
//                 display:false
//             },
//             ticks: {
//               beginAtZero: true
//             }   
//         }]
//         }
//     }
// });
// }

function getRecentPoints() {
    var databaseReference = database.ref(`Logs/Students/${getUser()}`)
    var recentStaffArray = []
    var recentStudentArray = []
  
    // Change the database reference to the staff one
    if (isUserStudent(getUser()) == false) {
      databaseReference = database.ref(`Logs/Staff/${getUser()}`)
    }
  
    // Get the data from firebase using the reference above
    databaseReference.limitToLast(10).on('value', function(snapshot) {
      recentStaffArray = []
      recentStudentArray = []
      var index = 1
  
      hideElement('last10Points-subHeading')
  
      snapshot.forEach(function(childSnapshot) {
        if (isUserStudent(getUser()) == false) {
          recentStaffArray[index] = {Student: childSnapshot.val().Student, Points: childSnapshot.val().Points, Reason: childSnapshot.val().Reason, Time: `${childSnapshot.val().Time.substring(16,21)} - ${childSnapshot.val().Time.substring(4, 15)}`}
        }else{
          recentStudentArray[index] = {Staff: childSnapshot.val().Staff, Points: childSnapshot.val().Points, Reason: childSnapshot.val().Reason, Time: `${childSnapshot.val().Time.substring(16, 21)} - ${childSnapshot.val().Time.substring(4, 15)}`}
        }
        
        showElement(`last10PointsUI-${index}`)
        index ++
      })
  
      // Reverse order of array to make sure that the latest record is on top
      recentStudentArray.reverse()
      recentStaffArray.reverse()
  
      if (isUserStudent(getUser()) == false) {
        // Staff
        console.log('Loading Recent Transactions for Staff')
  
        // Display elements
        dipslayRecentTransactions(recentStaffArray, false)
  
      }else{
        // Student
        console.log('Loading Recent Transactions for Student')
        
        // Display elements
        dipslayRecentTransactions(recentStudentArray, true)
      }
    })
  }

function dipslayRecentTransactions(recentArray, isStudent) {
  if (recentArray.length < 1) {
    if (isStudent) {
      writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`)
    } else {
      writeToElement(`last10Points-subHeading`, `You have not given any points out yet...`)
    }

    showElement('last10Points-subHeading')
    hideElement('recentPoints-Loader')
  }else{
    for (i = 0; i < recentArray.length -1; i++) {
      if (isStudent) {
        writeToElement(`last10Points-${i + 1}-RecordedBy`, recentArray[i].Staff)
      }else{
        writeToElement(`last10Points-${i + 1}-RecordedBy`, recentArray[i].Student)
      }
  
      writeToElement(`last10Points-${i + 1}-PointsModification`, recentArray[i].Points)
      writeToElement(`last10Points-${i + 1}-Reason`, recentArray[i].Reason)
      writeToElement(`last10Points-${i + 1}-Time`, recentArray[i].Time)
    }

    showElement('recentPoints-Headings')
    hideElement('recentPoints-Loader')
  }

  // Show 10 elements
  for (i = 1; i < 10; i++) {
    document.getElementById(`last10PointsUI-${i}`).style = 'display: block'
  }
}

function refreshAfterAddingPoints() {
  clearAll()
  document.getElementById('inputField').value = ""
}

function stageChallenge(){
  //document.getElementById('stageChallengeChart').style.display = 'flex'
  // generateStageChallengeChart("11","12")
  //hideElement('stageChallengeTotals-Loader')
}