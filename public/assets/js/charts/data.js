//!  ------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var yearGroupDataGlobal = [];

function getYearGroupTotals() {
    firebase.database().ref('/Users/').on('value', snapshot => {

        yearGroupDataGlobal = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};
    
        snapshot.forEach(user => {

            if (user.val().YearGroup == "7") yearGroupDataGlobal.Year7 += user.val().TotalPoints;
            if (user.val().YearGroup == "8") yearGroupDataGlobal.Year8  += user.val().TotalPoints;
            if (user.val().YearGroup == "9") yearGroupDataGlobal.Year9  += user.val().TotalPoints;
            if (user.val().YearGroup == "10") yearGroupDataGlobal.Year10  += user.val().TotalPoints;
            if (user.val().YearGroup == "11") yearGroupDataGlobal.Year11  += user.val().TotalPoints;
            if (user.val().YearGroup == "12") yearGroupDataGlobal.Year12  += user.val().TotalPoints;
            
        });
        
        // Round points
        if (yearGroupDataGlobal.Year7.toString().includes('.')) {
            yearGroupDataGlobal.Year7 = parseFloat(yearGroupDataGlobal.Year7) - 0.5;
        }

        if (yearGroupDataGlobal.Year8.toString().includes('.')) {
            yearGroupDataGlobal.Year8 = parseFloat(yearGroupDataGlobal.Year8) - 0.5;
        }

        if (yearGroupDataGlobal.Year9.toString().includes('.')) {
            yearGroupDataGlobal.Year9 = parseFloat(yearGroupDataGlobal.Year9) - 0.5;
        }

        if (yearGroupDataGlobal.Year10.toString().includes('.')) {
            yearGroupDataGlobal.Year10 = parseFloat(yearGroupDataGlobal.Year10) - 0.5;
        }

        if (yearGroupDataGlobal.Year11.toString().includes('.')) {
            yearGroupDataGlobal.Year11 = parseFloat(yearGroupDataGlobal.Year11) - 0.5;
        }

        if (yearGroupDataGlobal.Year12.toString().includes('.')) {
            yearGroupDataGlobal.Year12 = parseFloat(yearGroupDataGlobal.Year12) - 0.5;
        }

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

async function getRecentPoints() {
    if (await isStudent()) {
        firebase.database().ref(`Logs/Students/${getUser()}`).on('value', async logs => {
            var totalGreenStamp = 0;
            var totalPositiveMerit = 0;
            var totalOther = 0;

            // Iterate through all log items
            logs.forEach(log => {

                // Tally up total points for each category
                if (log.val().Reason == 'Green Stamp') {
                        totalGreenStamp += parseInt(log.val().Points);

                } else if (log.val().Reason == "Positive Merit") {
                        totalPositiveMerit += parseInt(log.val().Points);

                } else {                    
                    totalOther += parseInt(log.val().Points);                    
                }
            });

            // Remove 0.5 from the student's profile
            if (totalOther.toString().includes('.')) {
                parseFloat(totalOther) - 0.5;
            }

            if (logs.val() == null && await isStudent()) {
                writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`);
            } else {
                hideElement('last10Points-subHeading');
                showElement('recentPoints-Headings');
            }

            // Update chart data
            updateRecentChart(totalGreenStamp, totalPositiveMerit, totalOther);

            firebase.database().ref(`Logs/Students/${getUser()}`).limitToLast(10).on('value', logs => {
                var index = 1;
                var logItems = [];

                logs.forEach(log => {
                    logItems.push(log.val());
                });

                logItems.reverse();

                //Iterate through each log item
                logItems.forEach(log => {
                    var Staff = log.Staff;
                    var Reason = log.Reason;
                    
                    // Format time
                    const time = new Date(log.Time).toString();
                    var Day = time.substring(8, 10);
                    var Month = time.substring(4, 7);
                    var shortTime = convertTime(time.substring(16, 21));

                    var Time = `${Day} ${Month} - ${shortTime}`;

                    var logReason = (log.Reason == 'Green Stamp') ? `${log.Reason} x${log.Points}` : log.Reason;

                    writeToElement(`last10Points-${index}-RecordedBy`, Staff);
                    writeToElement(`last10Points-${index}-Reason`, logReason);
                    writeToElement(`last10Points-${index}-Time`, Time);

                    // Show last ten points item
                    showElement(`loadRecentPoints-${index}`);
                    showElement(`last10PointsUI-${index}`);

                    index++;
                });
            });
            
            // Hide loader
            hideElement('recentPoints-Loader');
        });
    } else {
        firebase.database().ref(`Logs/Staff/${getUser()}`).limitToLast(10).on('value', async logs => {
            var index = 1;
            var logItems = [];

            logs.forEach(log => {
                logItems.push(log.val());
            });

            if (logs.val() == null) {
                if (await isStaff()) writeToElement(`last10Points-subHeading`, `You haven't awarded any points to students yet...`);

            } else {
                hideElement('last10Points-subHeading');
                showElement('recentPoints-Headings');
            }

            logItems.reverse();

            // Iterate through each log item
            logItems.forEach(log => {
                var Student = log.Student;
                var Reason = log.Reason;
                var StudentNumber = log.StudentNumber;

                // Format time
                const time = new Date(log.Time).toString();
                var Day = time.substring(8, 10);
                var Month = time.substring(4, 7);
                var shortTime = convertTime(time.substring(16, 21));

                var Time = `${Day} ${Month} - ${shortTime}`;

                writeToElement(`last10Points-${index}-RecordedBy`, Student);
                writeToElement(`last10Points-${index}-Reason`, Reason);
                writeToElement(`last10Points-${index}-Time`, Time);

                setElementAttribute(`last10Points-${index}-Time`, 'fulltime', time);
                setElementAttribute(`last10Points-${index}-RecordedBy`, 'studentNumber', StudentNumber);

                // Show last ten points item
                showElement(`last10PointsUI-${index}`);

                index++;
            });

            hideElement('recentPoints-Loader');
        });
        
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

    // Reset data so that data from the last student doesn't come through.
    profileChart.config.data.datasets[0].data = []

    // Update data and make sure the graph only contains the points the student has received.
    
    if (greenStamps != 0) profileChart.data.datasets[0].data[0] = greenStamps;
    if (positiveMerits != 0) profileChart.data.datasets[0].data[1] = positiveMerits;
    if (other != 0) profileChart.data.datasets[0].data[2] = other;
    
    // Update chart
    profileChart.update();
}