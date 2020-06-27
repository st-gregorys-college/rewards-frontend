//!  ------------------------------------------------------------------------------------------
//!
//!  yearcoordinator.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function getLowestPoints() {

    // Get lowest points dropdown selection
    var e = document.getElementById('lowestPointsDropdown');
    var selectedThreshold = e.options[e.selectedIndex].value;

    // Get year group dropdown selection
    var e = document.getElementById('cohortLowestDropdown');
    var selectedYearGroup = e.options[e.selectedIndex].value;

    var lowPointsHTML = '';
    var index = 0;

    // Clear recent points list before adding elements back in
    writeToElement('lowestPointsList', '');

    allStudents.forEach(student => {
        if (student.TotalPoints <= parseInt(selectedThreshold)) {
            if (userYearGroup != "All") {
                if (student.YearGroup == userYearGroup) {
                    lowPointsHTML += `<div class="alert alert-primary" style="font-size: 14px; margin-bottom: 4px; padding: 8px; cursor: hand;" onclick="loadStudentProfile(this.id)" id="logItem${index}" studentNumber="${student.StudentNumber}"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - ${student.TotalPoints} points</div>`;
                }
            } else {
                if (student.YearGroup == selectedYearGroup) {
                    lowPointsHTML += `<div class="alert alert-primary" style="font-size: 14px; margin-bottom: 4px; padding: 8px; cursor: hand;" onclick="loadStudentProfile(this.id)" id="logItem${index}" studentNumber="${student.StudentNumber}"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}/${student.YearGroup}) - ${student.TotalPoints} points</div>`;
                } else if (selectedYearGroup == 'All') {
                    lowPointsHTML += `<div class="alert alert-primary" style="font-size: 14px; margin-bottom: 4px; padding: 8px; cursor: hand;" onclick="loadStudentProfile(this.id)" id="logItem${index}" studentNumber="${student.StudentNumber}"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}/${student.YearGroup}) - ${student.TotalPoints} points</div>`;
                }
            }
        }

        index++;
    });

    hideElement('lowestpoints-loader');
    writeToElement('lowestPointsList', lowPointsHTML);
}