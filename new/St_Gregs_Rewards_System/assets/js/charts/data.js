//!  ------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var yearGroupDataGlobal = [];

function getYearGroupTotals() {
    firebase.database().ref('Users/Students/').on('value', snapshot => {
        var year7Totals = 0;
        var year8Totals = 0;
        var year9Totals = 0;
        var year10Totals = 0;
        var year11Totals = 0;
        var year12Totals = 0;
    
        snapshot.forEach(user => {
            switch(user.val().YearGroup) {
                case "7": 
                year7Totals += user.val().Points;
                break;

                case "8": 
                year8Totals += user.val().Points;
                break;

                case "9":
                year9Totals += user.val().Points;
                break;

                case "10":
                year10Totals += user.val().Points;
                break;

                case "11":
                year11Totals += user.val().Points;
                break;

                case "12":
                year12Totals += user.val().Points;
                break;

                default:
            }
        });
        
        yearGroupDataGlobal = {Year7: year7Totals, Year8: year8Totals, Year9: year9Totals, Year10: year10Totals, Year11: year11Totals, Year12: year12Totals};
        
        // Populate chart with all data from array
        yearChart.data.datasets[0].data[0] = yearGroupDataGlobal.Year7;
        yearChart.data.datasets[0].data[1] = yearGroupDataGlobal.Year8;
        yearChart.data.datasets[0].data[2] = yearGroupDataGlobal.Year9;
        yearChart.data.datasets[0].data[3] = yearGroupDataGlobal.Year10;
        yearChart.data.datasets[0].data[4] = yearGroupDataGlobal.Year11;
        yearChart.data.datasets[0].data[5] = yearGroupDataGlobal.Year12;

        // Update chart
        yearChart.update();

        // Show chart and hide loader
        document.getElementById('yearTotalsChart').style.display = 'flex';
        hideElement('yearGroupTotals-Loader');

        // Show chart and hide loader
        document.getElementById('stageChallengeChart').style.display = 'flex';
        hideElement('stageChallengeTotals-Loader');

        updateStageChart();
    });
}

function updateStageChart() {
    var e = document.getElementById('stageSelection');
    var selectedStage = e.options[e.selectedIndex].value;

    var yearGroup1;
    var yearGroup2;

    var yearGroupData1;
    var yearGroupData2;

    // Pair year groups based on selected stage
    if (selectedStage == '4') {
        yearGroup1 = "7";
        yearGroup2 = "8";

        yearGroupData1 = yearGroupDataGlobal.Year7;
        yearGroupData2 = yearGroupDataGlobal.Year8;

    } else if (selectedStage == '5') {
        yearGroup1 = "9";
        yearGroup2 = "10";

        yearGroupData1 = yearGroupDataGlobal.Year9;
        yearGroupData2 = yearGroupDataGlobal.Year10;

    } else if (selectedStage == '6') {
        yearGroup1 = "11";
        yearGroup2 = "12";

        yearGroupData1 = yearGroupDataGlobal.Year11;
        yearGroupData2 = yearGroupDataGlobal.Year12;
    }

    // Update data
    stageChart.data.datasets[0].data[0] = yearGroupData1;
    stageChart.data.datasets[0].data[1] = yearGroupData2;

    // Update labels
    stageChart.data.labels = ["Year " + yearGroup1,"Year " + yearGroup2];

    // Change the colour of the bar depending on maximum
    if (yearGroupData1 < yearGroupData2) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(123, 180, 223)','rgba(136, 0, 36)'];

    } else if (yearGroupData1 > yearGroupData2) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(123, 180, 223, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(136, 0, 36)','rgba(123, 180, 223)'];

    } else {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = 'rgba(136, 0, 36)';
    }

    // Update chart
    stageChart.update();
}

function getRecentPoints() {
    var databaseReference = firebase.database().ref(`Logs/Students/${getUser()}`);
    var recentStaffArray = [];
    var recentStudentArray = [];
  
    databaseReference.on('value', user => {
        var totalGreenStamp = 0;
        var totalPositiveMerit = 0;
        var totalOther = 0;

        var rewardsArray = [];

        // Tally up different types of points
        user.forEach(points => {
        if (points.val().Reason.substring(0,11) == "Green Stamp") {
            totalGreenStamp += parseInt(points.val().Points);

        } else if (points.val().Reason == "Positive Merit") {
            totalPositiveMerit += parseInt(points.val().Points);

        } else {
            totalOther += parseInt(points.val().Points);
        }
      });
      
      rewardsArray = {greenStamp: totalGreenStamp, positiveMerit: totalPositiveMerit, otherPoints: totalOther};
  
      updateRecentChart(rewardsArray)
    })

    // Change the database reference to the staff one
    if (isUserStudent(getUser()) == false) {
        databaseReference = firebase.database().ref(`Logs/Staff/${getUser()}`);
    }

    // Get the data from firebase using the reference above
    databaseReference.limitToLast(10).on('value', user => {

        // Clear arrays
        recentStaffArray = [];
        recentStudentArray = [];

        // Hide subheading
        hideElement('last10Points-subHeading');
    
        var index = 1;

        // Populate array with the last to user awarded points
        user.forEach(function(childSnapshot) {
            var Student = childSnapshot.val().Student;
            var Points = childSnapshot.val().Points;
            var Reason = childSnapshot.val().Reason;
            var Time = `${childSnapshot.val().Time.substring(4, 15)} - ${childSnapshot.val().Time.substring(16,21)}`;
            var StudentNumber = childSnapshot.val().StudentNumber;

            // Populate array depending on user type
            if (isUserStudent(getUser())) {
                recentStudentArray[index] = {Staff: childSnapshot.val().Staff, Points: childSnapshot.val().Points, Reason: childSnapshot.val().Reason, Time: `${childSnapshot.val().Time.substring(4, 15)} - ${childSnapshot.val().Time.substring(16, 21)}`, StudentNumber: childSnapshot.val().StudentNumber};
            }else{
                recentStaffArray[index] = {Student: Student, Points: Points, Reason: Reason, Time: Time, StudentNumber: StudentNumber};
            }
            
            showElement(`last10PointsUI-${index}`);
            index ++;
        })

        // Reverse order of array to make sure that the latest record is on top
        recentStudentArray.reverse();
        recentStaffArray.reverse();

        displayRecentTransactions(recentStudentArray, recentStaffArray);
    });
}

function updateRecentChart(rewardsArray) {

    // Update data
    totalsChart.data.datasets[0].data[0] = rewardsArray.greenStamp;
    totalsChart.data.datasets[0].data[1] = rewardsArray.positiveMerit;
    totalsChart.data.datasets[0].data[2] = rewardsArray.otherPoints;
    
    // Update chart
    totalsChart.update();
}

function updateProfileChart(positiveMerits, greenStamps, other) {

    // Update data
    profileChart.data.datasets[0].data[0] = greenStamps;
    profileChart.data.datasets[0].data[1] = positiveMerits;
    profileChart.data.datasets[0].data[2] = other;
  
    // Update chart
    profileChart.update();
}