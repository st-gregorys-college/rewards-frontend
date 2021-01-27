//!  ------------------------------------------------------------------------------------------
//!
//!  view.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function switchTableAndChart(heading) {

    // Change Stage Challenge chart view
    if (heading == "stageChallenge") {

        // Show chart
        if (document.getElementById('stageChallengeChart').style.display === 'none') {
            populateDashboardGraphs();

            document.getElementById('stageChallengeChart').style = 'display: flex !important';
            document.getElementById('stageChallengeToggle').innerText = 'View Table';

            hideElement('stageChallengeTotals');
        } else  {
            hideElement('stageChallengeChart');

            document.getElementById('stageChallengeTotals').style = 'display: flex !important';
            document.getElementById('stageChallengeToggle').innerText = 'View Graph';
        }
    }

    // Change Total Points chart view
    if (heading == "totalPoints") {

        // Show chart
        if (document.getElementById('totalsChart').style.display === 'none') {
            document.getElementById('totalsChart').style = 'display: flex !important';
            document.getElementById('recent-points-button').innerText = 'View Recents';
            document.getElementById('recentPoints-Headings').style = 'display: none !important';

            hideElement('recent-points-list');
            totalsChart.update();
        } else  {
            hideElement('totalsChart');

            document.getElementById('recent-points-list').style = 'display: block !important';
            document.getElementById('recent-points-button').innerText = 'View Totals';
            document.getElementById('recentPoints-Headings').style = 'display: block !important';
        }
    }
}