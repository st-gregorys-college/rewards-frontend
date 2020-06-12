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
}).catch(error => {
    if (error.code != 'remoteconfig/fetch-throttle') {
        console.log('remote-config.js (line 26) - remoteConfig.fetchAndActivate()', error);
    } else {
        console.log('Remote Config - Fetch Throttle');
    }
});