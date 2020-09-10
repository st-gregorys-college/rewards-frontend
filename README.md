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


# Documentation To Complete
```javascript

    // This is a test piece of code.
    function firebaseHostingDeployment(somethingToParseIn) {
        firebase.database().ref('Users/Students/63895').once('value', snapshot => {
            console.log(snapshot.val());
        });
    }
```


## File Structure


## File Description and Purpose


## Function Description and Interaction
