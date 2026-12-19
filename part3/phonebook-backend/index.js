require('dotenv').config()
const express = require("express")
const app = express()
const morgan = require("morgan")
const Person = require('./models/person')

app.use(express.json())
app.use(express.static("dist"))

morgan.token("req-body", (req) => { return JSON.stringify(req.body) })

app.use(morgan(":method :url :status :res[content-length] - :response-time ms :req-body"))

app.get("/api/persons", (req, res, next) => {
    Person.find({}).then(result => res.json(result)).catch(e => next(e))
})

app.get("/info", (req, res, next) => {

    Person.find({}).then(result => {

        const line1 = `Phonebook has info for ${result.length} people\n\n`
        const timestamp = new Date(Date.now() + 19800000).toUTCString()

        res.send(line1 + timestamp + "+0530 (Indian Standard Time)").end()
    }).catch(e => next(e))
})

app.get("/api/persons/:id", (req, res, next) => {
    Person.findById(req.params.id)
        .then(person => {
            if (person) {
                return res.json(person)
            } else {
                return res.status(404).end()
            }
        })
        .catch(e => next(e))
})

app.delete("/api/persons/:id", (req, res, next) => {
    Person.findByIdAndDelete(req.params.id)
        .then(result => {
            console.log(result)
            res.status(204).end()
        })
        .catch(e => next(e))
})

app.post("/api/persons", (req, res, next) => {

    if (!req.body.name) {
        return res.status(400).json({ error: 'name must be supplied' })
    } else if (!req.body.number) {
        return res.status(400).json({ error: 'number must be supplied' })
    }

    const name = req.body.name
    const number = req.body.number

    Person.find({ name: name }).then(results => {
        if (results.length > 0) {
            console.log('name already exists')
            return res.status(400).json({ error: "name already exists" })
        } else {
            console.log('name already exist, creating new person')
            const newPerson = new Person({
                name: name,
                number: number
            })
            newPerson.save().then(result => {
                console.log(result)
                res.status(201).json(result)
            }).catch(e => next(e))
        }
    }).catch(e => next(e))
})

app.put("/api/persons/:id", (req, res, next) => {

    if (!req.body.name) {
        return res.status(400).json({ error: 'name must be supplied' })
    } else if (!req.body.number) {
        return res.status(400).json({ error: 'number must be supplied' })
    }

    Person.findById(req.params.id).then(person => {
        if (!person) {
            return res.status(404).end()            
        } else {
            person.name = req.body.name
            person.number = req.body.number
            person.save().then(updatedPerson => {
                res.json(updatedPerson)
            }).catch(e => next(e))
        }
    }).catch(e => next(e))
})

const errorHandler = (error, req, res, next) => {
    if (error.name === 'CastError') {
        console.log(error)
        return res.status(400).json({ error: 'malformed id' })
    } else if (error.name === 'ValidationError') {
        console.log(error)
        return res.status(400).json({ error: error.message })
    }

    next(error)
}

app.use(errorHandler)


PORT = process.env.PORT || 3001

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`)
})