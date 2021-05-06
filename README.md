# St Greg's Rewards Dashboard
The St Greg's Rewards system began development in December 2019. This system record student achievements within the school environment, such as community service, green stamps or positive merits etc. This system will replace existing software and procedures to provide a new interface for awarding points to students and for students to redeem points in exchange for a reward.

**System developed by Cooper Beltrami and Robert Bisset.**

## Features and Updates to be Implemented
- Administrator Node Removal
- Administration Analytics
- Student Profile Picture Automatic Deletion
- Rework Functionality to Integrate Junior School
- Dark Mode
- User Settings Page
- User Profile Page
- Sort Merits by Type
- Add Error Checking to All CSV Importing
- Data CSV Exporting
- Ensure user Administration is using API's
- Show the Current Positive Merit Value and Changelog
- Add Dialog to Remove Reward Fields
- Sorting and Filtering for Audit Logs
- Add Icons or Pictures to Rewards

## Manual Production Deployment
1. Download and Install [NodeJs](https://nodejs.org/en/download/current/)
2. Make sure serviceAccount.json is in the ```functions``` folder.
3. Open the Terminal (command prompt) within VS Code and make sure you are in the root of the project folder
4. (First time only) Run ``` npm install -g firebase-tools``` to install the Firebase CLI reference tools (if not already installed) 
5. (First time only) Run ``` cd functions``` and ``` npm install``` then ```cd..``` to return to the root of project folder
6. Run ``` firebase login``` and login with the credentials linked with the Firebase account
7. (First time only) Run ``` firebase init``` and follow the prompts, selecting Hosting and Functions
8. Run ``` firebase deploy --only hosting ``` OR ``` firebase deploy --only functions``` to deploy code to Firebase

***NOTE:** When manually deploying to Firebase you must ensure the firebase.json file is in the root directory. This file ensures the API's are pointed to the correct URL. (rewards.stgregs.nsw.edu.au/api/v1/\*\*). This file can can be downloaded [here](https://rewards.stgregs.nsw.edu.au/info/firebase.json).*

*Visit the Firebase [CLI Reference Documentation](https://firebase.google.com/docs/cli#install-cli-windows) for more information for managing, viewing and deploying to Firebase projects from Windows.*

## Continuous Integration Deployment
When pushing and committing new code to the repository, make sure that this is done in the correct branch. All code used for developed which shall not be included in the live version of the site should be pushed in the **development** branch or another branch specific to the feature.

When code for a new feature is to be deployed to the live site, the **development** branch must be merged into the **production** branch and then pushed to the repository. A Github Action will automatically deploy the code to Firebase Hosting and push it to the live site.

***NOTE:** Ensure that there is a FIREBASE_TOKEN set. This can be found in GitHub Settings/Secrets. To generate a new CI token run ```firebase login:ci```*

## Realtime Database Backups
Both the production and development databases and rules are set to backup every 24 hours and are compressed in a gzip format. Backups made more than 30 days prior will be automatically deleted.</br>
To restore the database to a backup follow the steps below. **NOTE: This will overwrite all existing data!**:
1. Navigate to the Realtime Database from the left side menu
2. Click on the 'Backups' tab in the top navigation bar
3. Click on the link which is most relevant to the day of backup you want to restore
4. Unzip the folder to extract a .json file. Eg. ```2020-09-16T18:54:24Z_st-gregs-rewards-production_data.json```
5. Navigate to the 'Data' tag in the top navigation bar. **Ensuring you are in root node!**
6. Click the menu (3 vertical dots) on the right side and click 'Import JSON'
7. Select the .json file and click the 'Import' button