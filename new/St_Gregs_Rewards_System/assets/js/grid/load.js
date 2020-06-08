//!  ------------------------------------------------------------------------------------------
//!
//!  load.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

try {
    for (i = 1; i <= 4; i++) {
        var gridItemPosition = getLocalStorageItem(`gridItem${i}Position`);
        var gridItemSize = getLocalStorageItem(`gridItem${i}Size`);

        // Load size and position of each grid item
        document.getElementById(`gridItem${i}`).setAttribute('data-gs-x', gridItemPosition.substring(0, gridItemPosition.indexOf(',')));
        document.getElementById(`gridItem${i}`).setAttribute('data-gs-y', gridItemPosition.substring(gridItemPosition.indexOf(',') + 1, gridItemPosition.length));
        
        // Set default size it one has not already been set
        if (gridItemSize === null) {
            document.getElementById(`gridItem${i}`).setAttribute('data-gs-width', '6');
        } else {
            document.getElementById(`gridItem${i}`).setAttribute('data-gs-width', gridItemSize);
        }
    }

    // Update grid position
    grid.commit();
} catch {
    console.log('A grid layout has not been saved yet!');
}


// When grid items change size or position
grid.on('change', (e, items) => {
    for (i = 1; i <= 4; i++) {
        var gridItemX = document.getElementById(`gridItem${i}`).getAttribute('data-gs-x');
        var gridItemY = document.getElementById(`gridItem${i}`).getAttribute('data-gs-y');
        var gridItemWidth = document.getElementById(`gridItem${i}`).getAttribute('data-gs-width');

        setLocalStorageItem(`gridItem${i}Position`, gridItemX + ',' + gridItemY);
        setLocalStorageItem(`gridItem${i}Size`, gridItemWidth);
    }
})