# St Greg's Rewards Dashboard
The St Greg's Rewards system began development in December 2019. This system record student achievements within the school environment, such as community service, green stamps or positive merits etc. This system will replace existing software and procedures to provide a new interface for awarding points to students and for students to redeem points in exchange for a reward.

**System developed by Cooper Beltrami and Robert Bisset.**

## Features and Updates to be Implemented
- Student Import Redesign
- Redevelop Authentication
- Administrator Node Removal
- Fix Awards
- Student Archiving
- Administration Analytics
- Student Profile Picture Automatic Deletion
- Local Administrator Login
- Change Dashboard to API's
- Rework Functionality to Integrate Junior School
- Revert Merit Actioning
- Dark Mode
- User Settings Page
- User Profile Page
- Sort Merits by Type
- Add Error Checking to All CSV Importing
- Data CSV Exporting
- Add Reward Redeeming Error Checking
- Ensure user Administration is using API's
- Add more Comprehensive Searching and Querying
- Show the Current Positive Merit Value and Changelog
- Add Dialog to Remove Reward Fields
- Sorting and Filtering for Audit Logs
- Add Icons or Pictures to Rewards 
- Fix Doubleup of Change User Administration Dropdown

## Manual Production Deployment
1. Download and Install [NodeJs](https://nodejs.org/en/download/current/)
2. Create a folder called 'Firebase'
3. Open the Command Prompt and navigate to the location of the folder
4. Run ``` npm install -g firebase-tools``` to install the Firebase CLI reference tools
5. Run ``` firebase login``` and login with the credentials linked with the Firebase account
6. Run ``` firebase init``` and follow the prompts, selecting Hosting and Functions
7. Run ``` firebase deploy --only hosting OR functions``` to deploy code to Firebase

*Visit the Firebase [CLI Reference Documentation](https://firebase.google.com/docs/cli#install-cli-windows) for more information for managing, viewing and deploying to Firebase projects from Windows.*

## Continuous Integration Deployment
When pushing and committing new code to the repository, make sure that this is done in the correct branch. All code used for developed which shall not be included in the live version of the site should be pushed in the **development** branch or another branch specific to the feature.

When code for a new feature is to be deployed to the live site, the **development** branch must be merged into the **production** branch and then pushed to the repository. A Github Action will automatically deploy the code to Firebase Hosting and push it to the live site.

## Firebase Project Pricing
Firebase is billed each month for usage over the free tier. The free tier is as follows:

| Service              | Usage                                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Cloud Firestore      | **Storage:** 1 Gigabyte<br>**Writes:** 20,000/Day</br>**Reads:** 50,000/Day</br>**Deletes:** 20,000/Day                                   |
| Cloud Functions      | **Invocations:** 125,000/Month<br>**GB Seconds:** 40,000/Month</br>**CPU Seconds:** 40,000/Month                                          |
| Hosting              | **Storage:** 10 Gigabyte<br>**Transferred:** 10 Gigabytes/Month                                                                           |
| Realtime Database    | **Simultaneous Connections:** 100<br>**Storage:** 1 Gigabyte</br>**Transferred:** 360 Megabytes/Day                                       |
| Storage              | **Storage:** 5 Gigabytes<br>**Transferred:** 1 Gigabyte/Day</br>**Upload Operations:** 20,000/Day</br>**Download Operations:** 50,000/Day |

Anything over the free tier listed above is billed according to the following PAYG cost structure. All costs can be monitored within the Firebase Console Usage and Billing page.

The pay as you go billing is as follows:
| Service              | Usage                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloud Firestore      | **Storage:** $0.18/Gigabyte<br>**Writes:** $0.18/100,000</br>**Reads:** $0.06/100,000</br>**Deletes:** $.02/100,000                                 |
| Cloud Functions      | **Invocations:** 2,000,000 Free. $0.40/1,000,000<br>**GB Seconds:** GCP Pricing</br>**CPU Seconds:** GCP Pricing                                    |
| Hosting              | **Storage:** $0.026/Gigabyte<br>**Transferred:** $0.15/Gigabyte                                                                                     |
| Realtime Database    | **Simultaneous Connections:** 200,000/Database<br>**Storage:** $5/Gigabyte</br>**Transferred:** $1/Gigabyte                                         |
| Storage              | **Storage:** $0.026/Gigabyte<br>**Transferred:** $0.12/Gigabyte</br>**Upload Operations:** $0.05/10,000</br>**Download Operations:** $0.004/10,000  |

## Standard Firebase Structure
When reading and writing to the Realtime Database, objects and JSON strings can be updated or set and will be parsed into key object pairs automatically. Realtime Database reading and writing is asynchronous, all code to be run using data snapshotted must be within the function to ensure the value doesn't return undefined. All code within the function will be run in order, code outside the function can run in a different order depending on the position of the Firebase function compared to the rest of the code.

### Realtime Database Read
The following code reads data from a specified reference in the database. Once this code is run, the firebase listener is destroyed and cannot read again until it is called again.
```javascript
function readOnceFromDatabase() {
    firebase.database().ref('Database/Location').once('value', snapshot => {
        // Do something
    });
}
```

The following code reads data from a specified reference in the database when data is changed. Once this function is run for the first time, the listener will stay actice and run the function again reading the new data. 
```javascript
function readOnChangeFromDatabase() {
    firebase.database().ref('Database/Location').once('value', snapshot => {
        // Do something
    });
}
```

### Realtime Database Write
The following code updates data at the specified node. If the key already exists it will overwrite only that data and leave the rest. If the keys don't exist, the data will be added. No keys or data is deleted using this action, only added.
```javascript
function writeUpdateToDatabase() {
    firebase.database().ref('Database/Location').update({

    });
}
```

The following code sets data at a specified node. If the key already exists the data will be updated, all keys which are not included in the set function will be removed.
```javascript
function writeSetToDatabse() {
    firebase.database().ref('Database/Location').set({

    });
}
```


# Documentation To Complete
## File Structure
## File Description and Purpose
## Function Description and Interaction