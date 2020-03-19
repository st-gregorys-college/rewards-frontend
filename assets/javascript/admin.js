function runLoad() {
    getPoints()
    getRewards()
}

function getPoints() {
    database.ref('/Items/Points').on('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            console.log(childSnapshot.val())
        })
    })
}

function getRewards() {
    database.ref('/Items/Reasons').on('value', function(snapshot) {
        snapshot.forEach(function(childSnapshot) {
            console.log(childSnapshot.val())
        })
    })
}