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
    'version': 'Developed By Cooper Beltrami & Robert Bisset © 2020. All Rights Reserved'
});

remoteConfig.fetchAndActivate().then(() => {
    console.log(`%c ${remoteConfig.getString('version')}`, 'font-size: 14px; color: green;');

    writeToElement('footer', `<div class="footer truncate" style="color: white">${remoteConfig.getString('version')}</div>`);
}).catch(error => {
    if (error.code != 'remoteconfig/fetch-throttle') {
        console.log('remote-config.js (line 26) - remoteConfig.fetchAndActivate(): ', error);
        writeAuditLog(`remote-config.js (line 26) - remoteConfig.fetchAndActivate(): ${error}`, getUser()).then(() => {
            console.log('Created new audit log.');
        });
    } else {
        console.log('Remote Config - Fetch Throttle');
    }
});