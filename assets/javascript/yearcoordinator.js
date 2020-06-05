function getYearGroup(yearGroup) {
    var yearGroupStudents = []

    if (yearGroup == 'All') {
        // User is an administrator
        firebase.database().ref('Users/Students/').on('value', snapshot => {
            snapshot.forEach(student => {
                yearGroupStudents.push(student.val())
            })

            loadGraphs(yearGroupStudents)
        })
    } else {
        firebase.database().ref('Users/Students/').orderByChild('YearGroup').equalTo(yearGroup).once('value', snapshot => {
            snapshot.forEach(student => {
                yearGroupStudents.push(student.val())
            })

            loadGraphs(yearGroupStudents)
        })
    }
}

function loadGraphs(studentsArray) {
    console.log(studentsArray)
}