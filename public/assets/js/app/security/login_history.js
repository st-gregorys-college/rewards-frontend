//!  ------------------------------------------------------------------------------------------
//!
//!  /app/security/login_history.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * 
 */
async function addLoginDeviceItem() {
    const { city, query, region } = await getNetworkingInformation();
    const { engine, version } = getBrowserType();
    const os = getOperatingSystem();

    const epoch = Date.now();

    return {
        city: city,
        ip: query,
        region: region,
        time: epoch,
        operating_system: os,
        browser: `${engine} v${version}`
    }
}


/**
 * 
 * @returns 
 */
async function getNetworkingInformation() {
    const { data: {
        city, query, region
    } } = await axios('http://ip-api.com/json');

    return {
        city, query, region
    }
}


/**
 * 
 * @returns 
 */
function getBrowserType() {
    const { userAgent } = navigator;
    
    let engine = null;
    let version = null;

    if (userAgent.includes('Firefox/')) {
        engine = 'Firefox'
        version = userAgent.split('Firefox/')[1];

    } else if (userAgent.includes('Edg/')) {
        engine = 'Edge'
        version = userAgent.split('Edg/')[1];

    } else if (userAgent.includes('Chrome/')) {
        engine = 'Chrome'
        version = userAgent.split('Chrome/')[1];

    } else if (userAgent.includes('Safari/')) {
        engine = 'Safari'
        version = userAgent.split('Safari/')[1];
    }

    return {
        engine, version
    }
}


/**
 * 
 * @returns 
 */
function getOperatingSystem() {
    const { appVersion } = navigator;

    let operating_system = '';

    const strings = [
        {s:'Windows 10', r:/(Windows 10.0|Windows NT 10.0)/},
        {s:'Windows 8.1', r:/(Windows 8.1|Windows NT 6.3)/},
        {s:'Windows 8', r:/(Windows 8|Windows NT 6.2)/},
        {s:'Windows 7', r:/(Windows 7|Windows NT 6.1)/},
        {s:'Windows Vista', r:/Windows NT 6.0/},
        {s:'Windows Server 2003', r:/Windows NT 5.2/},
        {s:'Windows XP', r:/(Windows NT 5.1|Windows XP)/},
        {s:'Windows 2000', r:/(Windows NT 5.0|Windows 2000)/},
        {s:'Windows ME', r:/(Win 9x 4.90|Windows ME)/},
        {s:'Windows 98', r:/(Windows 98|Win98)/},
        {s:'Windows 95', r:/(Windows 95|Win95|Windows_95)/},
        {s:'Windows NT 4.0', r:/(Windows NT 4.0|WinNT4.0|WinNT|Windows NT)/},
        {s:'Windows CE', r:/Windows CE/},
        {s:'Windows 3.11', r:/Win16/},
        {s:'Android', r:/Android/},
        {s:'Open BSD', r:/OpenBSD/},
        {s:'Sun OS', r:/SunOS/},
        {s:'Chrome OS', r:/CrOS/},
        {s:'Linux', r:/(Linux|X11(?!.*CrOS))/},
        {s:'iOS', r:/(iPhone|iPad|iPod)/},
        {s:'Mac OS X', r:/Mac OS X/},
        {s:'Mac OS', r:/(Mac OS|MacPPC|MacIntel|Mac_PowerPC|Macintosh)/},
        {s:'QNX', r:/QNX/},
        {s:'UNIX', r:/UNIX/},
        {s:'BeOS', r:/BeOS/},
        {s:'OS/2', r:/OS\/2/},
        {s:'Search Bot', r:/(nuhk|Googlebot|Yammybot|Openbot|Slurp|MSNBot|Ask Jeeves\/Teoma|ia_archiver)/}
    ];

    strings.forEach(os => {
        if (os.r.test(appVersion)) {
            return operating_system = os.s;
        }
    });

    return operating_system;
}