function homeroomButtonClick(homeroomId) {
    firebase.database().ref(`/Users/Students/`).orderByChild('Homeroom').equalTo(homeroomId).once('value', snapshot => {
        var numberOfStudents = Object.keys(snapshot.val()).length
        var studentHtml = ''

        for (i = 0; i < numberOfStudents; i++) {
            
        }
    })
}