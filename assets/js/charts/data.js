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

function getRecentPoints() {
    if (isUserStudent(getUser())) {
        firebase.database().ref(`Logs/Students/${getUser()}`).on('value', logs => {
            var totalGreenStamp = 0;
            var totalPositiveMerit = 0;
            var totalOther = 0;
    
            // Iterate through all log items
            logs.forEach(log => {
    
                // Tally up total points for each category
                if (log.val().Reason.substring(0, 11) == 'Green Stamp') {
                    totalGreenStamp += parseInt(log.val().Points);

                } else if (log.val().Reason == "Positive Merit") {
                    totalPositiveMerit += parseInt(log.val().Points);

                } else {
                    totalOther += parseInt(log.val().Points);
                }
            })

            // Update chart data
            updateRecentChart(totalGreenStamp, totalPositiveMerit, totalOther);

            // Show the subheading which will be removed if the user has awarded or received points already
            showElement('last10Points-subHeading');

            firebase.database().ref(`Logs/Students/${getUser()}`).limitToLast(10).on('value', logs => {
                var index = 1;
                var logItems = [];

                // Hide subheading stating user has no points yet
                hideElement('last10Points-subHeading');

                logs.forEach(log => {
                    logItems.push(log.val());
                });

                logItems.reverse();

                //Iterate through each log item
                logItems.forEach(log => {
                    var Staff = log.Staff;
                    var Reason = log.Reason;
                    
                    // Format time
                    var Day = log.Time.substring(8, 10);
                    var Month = log.Time.substring(4, 7);
                    var shortTime = convertTime(log.Time.substring(16, 21));

                    var Time = `${Day} ${Month} - ${shortTime}`;

                    writeToElement(`last10Points-${index}-RecordedBy`, Staff);
                    writeToElement(`last10Points-${index}-Reason`, Reason);
                    writeToElement(`last10Points-${index}-Time`, Time);

                    // Show last ten points item
                    showElement(`loadRecentPoints-${index}`);
                    showElement(`last10PointsUI-${index}`);

                    index++;
                })
            })

            // Show headings and hide loader
            showElement('recentPoints-Headings');
            hideElement('recentPoints-Loader');
        })
    } else {

        // Show the subheading which will be removed if the user has awarded or received points already
        showElement('last10Points-subHeading');

        firebase.database().ref(`Logs/Staff/${getUser()}`).limitToLast(10).on('value', logs => {
            var index = 1;
            var logItems = [];
            
            // Hide subheading stating user has no points yet
            hideElement('last10Points-subHeading');

            logs.forEach(log => {
                logItems.push(log.val());
            });

            logItems.reverse();

            // Iterate through each log item
            logItems.forEach(log => {
                var Student = log.Student;
                var Reason = log.Reason;
                var StudentNumber = log.StudentNumber;

                // Format time
                var Day = log.Time.substring(8, 10);
                var Month = log.Time.substring(4, 7);
                var shortTime = convertTime(log.Time.substring(16, 21));

                var Time = `${Day} ${Month} - ${shortTime}`;

                writeToElement(`last10Points-${index}-RecordedBy`, Student);
                writeToElement(`last10Points-${index}-Reason`, Reason);
                writeToElement(`last10Points-${index}-Time`, Time);

                setElementAttribute(`last10Points-${index}-RecordedBy`, 'studentNumber', StudentNumber);

                // Show last ten points item
                showElement(`last10PointsUI-${index}`);

                index++;
            })

            // Show headings and hide loader
            showElement('recentPoints-Headings');
            hideElement('recentPoints-Loader');
        })
    }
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

function updateRecentChart(greenStamps, positiveMerits, other) {

    // Update data
    totalsChart.data.datasets[0].data[0] = greenStamps;
    totalsChart.data.datasets[0].data[1] = positiveMerits;
    totalsChart.data.datasets[0].data[2] = other;
    
    // Update chart
    totalsChart.update();
}

function updateProfileChart(positiveMerits, greenStamps, other) {

    // Update data and make sure the graph only contains the points the student has received.
    if (positiveMerits != 0) {
        profileChart.data.datasets[0].data[1] = positiveMerits;
    } 

    if (greenStamps != 0) {
        profileChart.data.datasets[0].data[0] = greenStamps;
    }

    if (other != 0) {
        profileChart.data.datasets[0].data[2] = other;
    }
  
    // Update chart
    profileChart.update();
}