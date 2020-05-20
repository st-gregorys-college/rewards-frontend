function homeroomButtonClick(homeroomId) {
    firebase.database().ref(`/Users/Students/`).orderByChild('HomeRoom').equalTo(homeroomId).once('value', snapshot => {
        var numberOfStudents = Object.keys(snapshot.val()).length
        var studentsHtml = ''

        // Get the homeroom code
        var homeroomCode = snapshot.child(Object.keys(snapshot.val())[0]).val().HomeRoom
        var yearGroup = snapshot.child(Object.keys(snapshot.val())[0]).val().YearGroup

        writeToElement(`year${yearGroup}-heading`, `Homeroom - ${homeroomCode}`)
        
        console.log(numberOfStudents, snapshot.val())

        // Load all students into html
        snapshot.forEach(student => {
            studentsHtml += `
                <div>

                </div>
            `
        })

        // Load students into page
    })
}