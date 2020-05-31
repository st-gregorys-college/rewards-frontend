//!  ------------------------------------------------------------------------------------------
//!
//!  student-interface.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

function loadStudentInterface() {
    hideElement('searchInterface')
}

function populateTopTen() {
    var e = document.getElementById('cohortSelection')
    var selectedYearGroup = e.options[e.selectedIndex].value
    
    // Wipe out existing values
    for (i = 1; i < 11; i ++) {
      document.getElementById(`top10InCohort-${i}-Name`).innerText = ""
      document.getElementById(`top10InCohort-${i}-Points`).innerText = ""
      document.getElementById(`top10InCohort-${i}-Year`).innerText = ""
    }

    hideElement('schoolTopTen-subHeading')
  
    if (selectedYearGroup == "All") {
      getSchoolTopTen()
    } else {
      getCohortTop10()
    }
}

function getCohortTop10() {
  database.ref('Users/Students/').on('value', function(snapshot) {
    var yearXStudents = []
    var index = 0
    var e = document.getElementById('cohortSelection')
    var selectedYearGroup = e.options[e.selectedIndex].value
    
    hideElement(`top-ten-year`)
    showElement('last10PointsHeadings')

    snapshot.forEach(function(childSnapshot) {
      
      if (childSnapshot.val().YearGroup == selectedYearGroup) {
        yearXStudents[index] = {Name: childSnapshot.val().Name, Points: childSnapshot.val().Points, Year: childSnapshot.val().YearGroup, StudentNumber: childSnapshot.val().StudentNumber} // Add year X students to object
        
        index ++
      }
      yearXStudents.sort(sortArrayByKey("Points", "desc")) // Sort array based on student points
    })

    for (i = 1; i < 11; i ++) {
      document.getElementById(`top10InCohort-${i}-Name`).innerText = `${i}.  ${yearXStudents[i-1].Name}`
      document.getElementById(`top10InCohort-${i}-Points`).innerText = yearXStudents[i-1].Points
      document.getElementById(`top10InCohort-${i}-Name`).setAttribute('studentnumber', yearXStudents[i-1].StudentNumber)
    }
  })
}

var filtered = false

function filterRecentPoints() {
  if (filtered === false) {
    document.getElementById('recent-points-header').innerText = 'Filtered Points'
    document.getElementById('recent-points-button').innerText = 'View Recent'
    hideElement('')
    filtered = true
  } else {
    document.getElementById('recent-points-header').innerText = 'Recent'
    document.getElementById('recent-points-button').innerText = 'View Filtered'
    filtered = false
  }
}

function enableTotalsButton() {
  firebase.database().ref(`Users/Students/${getUser()}/Points`).on('value', snapshot => {
      if (snapshot.val() == 0) {
          console.log('No Points')
          document.getElementById('recent-points-button').style = "display: none; outline: none;"
      } else {
          document.getElementById('recent-points-button').style = "display: block; outline: none;"
      }
  })
}

function changeStageChallengeDropdown() {
  database.ref('Users/Students/').child(getUser()).once('value', function(snapshot) {
      var yearGroup = snapshot.val().YearGroup
      var dropdown = document.getElementById('stageSelection')

      if (yearGroup == 12 || yearGroup == 11) {
          dropdown.value = "6"
      } else if (yearGroup == 10 || yearGroup == 9) {
          dropdown.value = "5"
      } else if (yearGroup == 8 || yearGroup == 7) {
          dropdown.value = "4"
      }
  })
}