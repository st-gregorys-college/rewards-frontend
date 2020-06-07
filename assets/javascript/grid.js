var grid = GridStack.init()

// Grid load
// Make sure on first load that it creates a layout

try {
    for (i = 1; i <= 4; i++) {
        var gridItemPosition = getLocalStorageItem(`gridItem${i}Position`)
        var gridItemSize = getLocalStorageItem(`gridItem${i}Size`)

        document.getElementById(`gridItem${i}`).setAttribute('data-gs-x', gridItemPosition.substring(0, gridItemPosition.indexOf(',')))
        document.getElementById(`gridItem${i}`).setAttribute('data-gs-y', gridItemPosition.substring(gridItemPosition.indexOf(',') + 1, gridItemPosition.length))
        
        // Set default size it one has not already been set
        if (gridItemSize === null) {
            document.getElementById(`gridItem${i}`).setAttribute('data-gs-width', '6')
        } else {
            document.getElementById(`gridItem${i}`).setAttribute('data-gs-width', gridItemSize)
        }
    }
} catch {
    console.log('A grid layout has not been saved yet.')
}


// Update grid position
grid.commit()

// On grid change event
grid.on('change', function(e, items) {
    for (i = 1; i <= 4; i++) {
        setLocalStorageItem(`gridItem${i}Position`, document.getElementById(`gridItem${i}`).getAttribute('data-gs-x') + ',' + document.getElementById(`gridItem${i}`).getAttribute('data-gs-y'))
        setLocalStorageItem(`gridItem${i}Size`, document.getElementById(`gridItem${i}`).getAttribute('data-gs-width'))
    }
})