//!  ------------------------------------------------------------------------------------------
//!
//!  /app/account/security.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * 
 */
function loadSecurityInformation() {
    const { email } = firebase.auth().currentUser;
    const account = document.getElementById('account');
    
    account.innerText = email;
}


/**
 * 
 */
async function loadLoginHistory() {
    const items = await getLoginHistory(5);
    const list = document.querySelector('#loginHistoryList');

    let previousNode = null;

    for (item in items) {
        const { operating_system, browser, city, region, time } = items[item];
        const date = moment(time).format('MMMM DD - hh:mm A');

        const div = document.createElement('div');
        div.classList = 'list-group-item';
        div.innerHTML = `
            <div class="row align-items-center">
                <div class="col-auto">

                    <!-- Icon -->
                    <div class="icon icon-sm text-gray-400">
                        ${
                            operating_system === 'iOS'
                            ? 
                            '<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><path d="M0 0h24v24H0z"></path><path d="M8 2.5c-.69 0-1.25.56-1.25 1.25v16.5c0 .69.56 1.25 1.25 1.25h8c.69 0 1.25-.56 1.25-1.25V3.75c0-.69-.56-1.25-1.25-1.25H8z" fill="#335EEA" opacity=".3"></path><path d="M8 2.5c-.69 0-1.25.56-1.25 1.25v16.5c0 .69.56 1.25 1.25 1.25h8c.69 0 1.25-.56 1.25-1.25V3.75c0-.69-.56-1.25-1.25-1.25H8zM8 1h8a2.75 2.75 0 012.75 2.75v16.5A2.75 2.75 0 0116 23H8a2.75 2.75 0 01-2.75-2.75V3.75A2.75 2.75 0 018 1zm1.5.75h5a.5.5 0 01.5.5v1a.5.5 0 01-.5.5h-5a.5.5 0 01-.5-.5v-1a.5.5 0 01.5-.5z" fill="#335EEA"></path></g></svg>'
                            :
                            '<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd"><path d="M0 0h24v24H0z"></path><path d="M5 5v11h14V5H5zm0-2h14c1.42 0 2 .716 2 1.6v12.8c0 .884-.58 1.6-2 1.6H5c-1.42 0-2-.716-2-1.6V4.6C3 3.716 3.58 3 5 3zm7 15a.5.5 0 100-1 .5.5 0 000 1z" fill="#335EEA"></path><path fill="#335EEA" opacity=".3" d="M5 5v11h14V5z"></path><rect fill="#335EEA" opacity=".3" x="10" y="20" width="4" height="1" rx=".5"></rect></g></svg>'
                        }
                    </div>
                </div>
                <div class="col ms-n5">

                    <!-- Heading -->
                    <p class="mb-0">${operating_system} · ${browser}</p>

                    <!-- Text -->
                    <small class="text-gray-700">${city}, ${region} · ${date}</small>
                </div>
            </div>
        `;

        list.insertBefore(div, previousNode);
        previousNode = div;
    }
}