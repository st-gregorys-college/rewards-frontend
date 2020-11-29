# St Greg's Rewards Dashboard
The St Greg's Rewards system began development in December 2019. This system record student achievements within the school environment, such as community service, green stamps or positive merits etc. This system will replace existing software and procedures to provide a new interface for awarding points to students and for students to redeem points in exchange for a reward.

**System developed by Cooper Beltrami and Robert Bisset.**

## Features and Updates to be Implemented
- Redevelop Authentication
- Administrator Node Removal
- Administration Analytics
- Fix Awards Error Checking
- Student Profile Picture Automatic Deletion
- Change Dashboard to API's
- Rework Functionality to Integrate Junior School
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

## Manual Production Deployment
1. Download and Install [NodeJs](https://nodejs.org/en/download/current/)
2. Create a folder called 'Firebase'
3. Open the Command Prompt and navigate to the location of the folder
4. Run ``` npm install -g firebase-tools``` to install the Firebase CLI reference tools
5. Run ``` firebase login``` and login with the credentials linked with the Firebase account
6. Run ``` firebase init``` and follow the prompts, selecting Hosting and Functions
7. Run ``` firebase deploy --only hosting OR functions``` to deploy code to Firebase

***NOTE:** When manually deploying to Firebase you must ensure the firebase.json file is in the root directory. This file ensures the API's are pointed to the correct URL. (rewards.stgregs.nsw.edu.au/api/v1/\*\*). This file can can be downloaded [here](https://rewards.stgregs.nsw.edu.au/info/firebase.json).*

*Visit the Firebase [CLI Reference Documentation](https://firebase.google.com/docs/cli#install-cli-windows) for more information for managing, viewing and deploying to Firebase projects from Windows.*

## Continuous Integration Deployment
When pushing and committing new code to the repository, make sure that this is done in the correct branch. All code used for developed which shall not be included in the live version of the site should be pushed in the **development** branch or another branch specific to the feature.

When code for a new feature is to be deployed to the live site, the **development** branch must be merged into the **production** branch and then pushed to the repository. A Github Action will automatically deploy the code to Firebase Hosting and push it to the live site.

***NOTE:** Ensure that there is a FIREBASE_TOKEN set. This can be found in GitHub Settings/Secrets. To generate a new CI token run ```firebase login:ci```*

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

### Realtime Database Backups
Both the production and development databases and rules are set to backup every 24 hours and are compressed in a gzip format. Backups made more than 30 days prior will be automatically deleted.</br>
To restore the database to a backup follow the steps below. **NOTE: This will overwrite all existing data!**:
1. Navigate to the Realtime Database from the left side menu
2. Click on the 'Backups' tab in the top navigation bar
3. Click on the link which is most relevant to the day of backup you want to restore
4. Unzip the folder to extract a .json file. Eg. ```2020-09-16T18:54:24Z_st-gregs-rewards-production_data.json```
5. Navigate to the 'Data' tag in the top navigation bar. **Ensuring you are in root node!**
6. Click the menu (3 vertical dots) on the right side and click 'Import JSON'
7. Select the .json file and click the 'Import' button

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
    firebase.database().ref('Database/Location').on('value', snapshot => {
        // Do something
    });
}
```

### Realtime Database Write
The following code updates data at the specified node. If the key already exists it will overwrite only that data and leave the rest. If the keys don't exist, the data will be added. No keys or data is deleted using this action, only added.
```javascript
function writeUpdateToDatabase() {
    firebase.database().ref('Database/Location').update({
        // Do something
    });
}
```

The following code sets data at a specified node. If the key already exists the data will be updated, all keys which are not included in the set function will be removed.
```javascript
function writeSetToDatabse() {
    firebase.database().ref('Database/Location').set({
        // Do something
    });
}
```

### Realtime Database Delete
The following code deletes data at a specified node. Updating a key without any data will delete it entirely
```javascript
function deleteNullKeyFromDatabase() {
    firebase.database().ref('Database/Location').update({
        Key: undefined
    });
}
```

The following code deletes a key specified within the database reference. All data within that node will be removed.
```javascript
function deleteKeyFromDatabase() {
    firebase.database().ref('Database/Location/Key').delete();
}
```

## Realtime Database Structure
There are two databases for the project. One is used for production (**st-gregs-rewards-production**) and one for development (**st-gregs-rewards-production-b8e0c**). The development database is automatically set when the project runs on **localhost** or **127.0.0.1** addresses.</br></br>
***NOTE:** None of the Firebase Serverless Functions will run on the development database, nor will API's affect the development database. All Firebase Serverless Function and API's will modify and be triggered by the production database.*

```json
"st-gregs-rewards-production": {
    "Items": {
        "PointModifiers": {
            "Year7": 1,
            "Year8": 1,
            "Year9": 1,
            "Year10": 1,
            "Year11": 1,
            "Year12": 1,
        },
        "PositiveMerit": {
            "Value": 3
        },
        "Reasons": {
            "-M8crN9JpgWjzy-H4d_z": "Helping Another Student",
        }
    },
    "Logs": {
        "Greenstamps": {
            "rbisset": {
                "-MAhe2GZso3gz_EhTQR-": {
                    "Points": "1",
                    "Reason": "Green Stamp",
                    "Student": "Cooper BELTRAMI",
                    "StudentNumber": "63895",
                    "Time": "Fri Jun 26 2020 08:45:23",
                }
            }
        },
        "Merits": {
            "63895": {
                "-ME54qmuzhXBEl2gtNE8": {
                    "Actioned": true,
                    "Merit": "Blue Merit",
                    "Name": "Cooper BELTRAMI",
                    "StudentNumber": "63895",
                    "Time": "Fri Aug 07 2020 09:24:51",
                }
            }
        },
        "Positive_Merits": {
            "rbisset": {
                "Emailed": false,
                "Points": 3,
                "Reason": "Positive Merit",
                "Staff": "rbisset",
                "StudentName": "Cooper BELTRAMI",
                "StudentNumber": "63895",
                "Subject": "English",
                "TeacherComment": "Submitting Practice Essay.!",
                "Time": "Thu Jun 18 2020 13:19:26",
            }
        },
        "Positive_Merit_Imports": {
            "-MGb8Gv3g-3jYrJmwZik": {
                "NumberOfMerits": 166,
                "PositiveMeritWorth": 3,
                "Staff": "Robert Bisset",
                "Time": "Mon Sep 07 2020 15:58:40",
            }
        },
        "Staff": {
            "rbisset": {
                "-MAhf6xnNZJshwqQC6H9": {
                    "Points": "N/A",
                    "Reason": "Green Stamps",
                    "Student": "Homeroom - 12HRB",
                    "StudentNumber": "N/A",
                    "Time": "Fri Jun 26 2020 08:50:04",
                },
                "--MDD6xV6LOLMDUEmatET": {
                    "Points": 1,
                    "Reason": "Community Service",
                    "Student": "Cooper BELTRAMI",
                    "StudentNumber": "63895",
                    "Time": "Mon Jul 27 2020 12:35:19",
                }
            }
        },
        "Students": {
            "63895": {
                "-MA4R5v8TygBVtVNxZMI": {
                    "Emailed": false,
                    "Points": 3,
                    "Reason": "Positive Merit",
                    "Staff": "rbisset",
                    "StudentName": "Cooper BELTRAMI",
                    "StudentNumber": "63895",
                    "Subject": "Software Design & Development",
                    "TeacherComment": "Great work in class!",
                    "Time": "Thu Jun 18 2020 13:19:39",
                },
                "-MAhjsxmybOAYlDx0eV3": {
                    "Points": "1",
                    "Reason": "Green Stamp",
                    "Staff": "rbisset",
                    "Time": "Fri Jun 26 2020 09:10:53",
                }
            }
        },
    },
    "Users": {
        "Students": {
            "63895": {
                "2020": 23,
                "fcmToken": "cVXx4QYF12jVCl4F0FHTzw:APA91bEvfDeAhFjyfKqD0qW9...",
                "HomeRoom": "12HRB",
                "lastLogon": "Tue Aug 11 11:59 AM",
                "MeritPoints": 0,
                "Name": "Cooper BELTRAMI",
                "Points": 23,
                "StudentNumber": "63896",
                "TotalAwards": 0,
                "TotalPoints": 23,
                "YearGroup": "12",
                "profileUrl": "https://firebasestorage.com/st-gregs-rewards-...",
            }
        },
        "Staff": {
            "rbisset": {
                "isAdministrator": true,
                "lastLogon": "Sat Sep 12 9:58 AM",
            }
        }
    }
}
```

## Realtime Database Rules
Database Rules have been setup to ensure users only have access to nodes of the database which are required. All students have no write access to the database and can only read from specific point within the database. This ensures that even with malicious code, they are unable to make modifications to data. Staff have read and write access to most nodes within the database.

All users who read and write to the database must also be authenticated, either through local administration accounts or Microsoft Active Directory linked accounts.

### Student Access
Write : **None**</br>
Read : **Partial**
- Users/Students/
- Logs/Students/

### Staff Access
Write : **Unrestricted**</br>
Read : **Unrestricted**
- Users/Students/
- Users/Staff/
- Logs/Students/
- Logs/Staff/
- Logs/Greenstamps/
- Logs/Merits/
- Logs/Positive_Merits/
- Logs/Positive_Merit_Imports/
- Items/PointModifiers/
- Items/PositiveMerit/
- Items/Reasons/

### Administrator Access
Write : **Unrestricted**</br>
Read : **Unrestricted**
- Users/Students/
- Users/Staff/
- Logs/Students/
- Logs/Staff/
- Logs/Greenstamps/
- Logs/Merits/
- Logs/Positive_Merits/
- Logs/Positive_Merit_Imports/
- Items/PointModifiers/
- Items/PositiveMerit/
- Items/Reasons/

## Project File Structure


# Documentation To Complete
## File Description and Purpose
## Function Description and Interaction