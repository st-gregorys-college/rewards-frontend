function searchHomerooms() {
    var inputField = document.getElementById('homeroom-field').value

    console.log(inputField)
}

function homeroomButtonClick(homeroomId) {
    firebase.database().ref(`/Users/Students/`).orderByChild('Homeroom').equalTo(homeroomId).once('value', snapshot => {
        console.log(snapshot.val())
    })
}