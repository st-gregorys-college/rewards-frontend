//!  ------------------------------------------------------------------------------------------
//!
//!  /app/account/notifications.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * 
 */
async function loadNotificationInformation() {
    const inboxSwitch = document.querySelector('#inboxSwitch');
    const announcementSwitch = document.querySelector('#announcementSwitch');
    const milestoneSwitch = document.querySelector('#milestoneSwitch');
    const alertSwitch = document.querySelector('#alertSwitch');

    const settings = await (
        await firebase.database().ref(`/Settings/${getUser()}/Notifications`).once('value')
    ).val();

    if (settings && settings.Inbox === false) toggleSwitch(inboxSwitch);
    if (settings && settings.Announcements === false) toggleSwitch(announcementSwitch);
    if (settings && settings.Milestones === false) toggleSwitch(milestoneSwitch);
    if (settings && settings.Alerts === false) toggleSwitch(alertSwitch);
}


/**
 * 
 */
document.querySelector('#inboxSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Inbox: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications when you have new messages in your inbox`
    );
}


/**
 * 
 */
document.querySelector('#announcementSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Announcements: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifcation for platform announcements`
    );
}


/**
 * 
 */
document.querySelector('#milestoneSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Milestones: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications when you reach a new milestone`
    );
}


/**
 * 
 */
document.querySelector('#alertSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Alerts: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications for security and other important alerts regarding your account`
    );
}