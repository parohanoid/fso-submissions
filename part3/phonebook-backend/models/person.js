const mongoose = require('mongoose')

const url = process.env.MONGODB_URI

mongoose.set('strictQuery', false)


mongoose.connect(url, { family: 4 })
    .then(result => {
        console.log("Connected to MongoDB")
    })
    .catch(error => {
        console.log(`Couldn't connect to MongoDB ${error}`)
    })

const personSchema = new mongoose.Schema({
    name: String,
    number: String
})

mongoose.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
    }
})

module.exports = new mongoose.model('Person', personSchema)