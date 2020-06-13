//!  ------------------------------------------------------------------------------------------
//!
//!  remote-config.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

const remoteConfig = firebase.remoteConfig();

remoteConfig.settings = {
    minimumFetchIntervalMillis: 60000
};

// Setup default parameter values
remoteConfig.defaultConfig = ({
    'version': ''
});

remoteConfig.fetchAndActivate().then(() => {
    console.log('Remote Config Enabled');
    console.log('App Version', remoteConfig.getString('version'));

    if (getWindowTitle() == 'St Greg\'s Rewards - Dashboard') {
        writeToElement('footer', `<div class="footer truncate" style="color: white">Version ${remoteConfig.getString('version')}. Developed By Cooper Beltrami & Robert Bisset &copy 2020. All Rights Reserved</div>`);
    }
}).catch(error => {
    if (error.code != 'remoteconfig/fetch-throttle') {
        console.log('remote-config.js (line 26) - remoteConfig.fetchAndActivate(): ', error);
        writeAuditLog(`remote-config.js (line 26) - remoteConfig.fetchAndActivate(): ${error}`, getUser());
    } else {
        console.log('Remote Config - Fetch Throttle');
    }
});