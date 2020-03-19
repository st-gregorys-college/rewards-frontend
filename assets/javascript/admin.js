function runLoad() {
    getPoints()
    getRewards()
}

function getPoints() {
    var index = 1

    database.ref('/Items/Points').on('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            document.getElementById(`pointsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields">${index}. <strong>${childSnapshot.val()}</strong></div>`
            index++
        })
    })
}

function getRewards() {
    var index = 1

    database.ref('/Items/Reasons').on('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            document.getElementById(`reasonsList-${index}`).innerHTML = `<div class="alert alert-primary points-fields">${index}. <strong>${childSnapshot.val()}</strong></div>`
            index++
        })
    })
}

function addPoints() {

}

function addReasons() {
    
}