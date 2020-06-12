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
    var selectedThreshhold = e.options[e.selectedIndex].value;

    // Get year group dropdown selection
    var e = document.getElementById('cohortLowestDropdown');
    var selectedYearGroup = e.options[e.selectedIndex].value;

    var lowPointsHTML = '';

    // Clear list items
    writeToElement('lowestPointsList', '');

    allStudents.forEach(student => {
        if (student.TotalPoints <= parseInt(selectedThreshhold)) {
            if (selectedYearGroup != "All") {
                if (student.YearGroup == selectedYearGroup) {
                    lowPointsHTML += `<div class="alert alert-primary" style="font-size: 14px; margin-bottom: 4px; padding: 8px;"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - ${student.TotalPoints} points</div>`;
                }
            } else {
                lowPointsHTML += `<div class="alert alert-primary" style="font-size: 14px; margin-bottom: 4px; padding: 8px;"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}/${student.YearGroup}) - ${student.TotalPoints} points</div>`;
            }
        }
    });

    hideElement('lowestPoints-Loader');
    writeToElement('lowestPointsList', lowPointsHTML);
}