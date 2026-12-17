const express = require("express")
const app = express()
const morgan = require("morgan")

app.use(express.json())
app.use(express.static("dist"))

morgan.token("req-body", (req) => { return JSON.stringify(req.body) })

app.use(morgan(":method :url :status :res[content-length] - :response-time ms :req-body"))

let persons = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
]

app.get("/api/persons", (req, res) => {
    res.json(persons)
})

app.get("/info", (req, res) => {

    const line1 = `Phonebook has info for ${persons.length} people\n\n`

    const timestamp = new Date(Date.now() + 19800000).toUTCString()

    res.send(line1 + timestamp + "+0530 (Indian Standard Time)").end()
})

app.get("/api/persons/:id", (req, res) => {
    const id = req.params.id
    const person = persons.find(person => person.id == id)
    if (!person) {
        res.status(404).end()
    } else {
        res.json(person)
    }
})

app.delete("/api/persons/:id", (req, res) => {
    const id = req.params.id
    persons = persons.filter(person => person.id !== id)
    res.status(204).end()
})

app.post("/api/persons", (req, res) => {


    if (!req.body.name) {
        return res.status(400).json({ error: 'name must be supplied' })
    } else if (!req.body.number) {
        return res.status(400).json({ error: 'number must be supplied' })
    }

    const exists = persons.find(p => p.name === req.body.name)
    
    if (exists) {
        return res.status(400).json({ error: 'name must be unique' })
    }

    const id = String(Math.floor(Math.random() * 100000000000))
    const person = {
        id: id,
        name: req.body.name,
        number: req.body.number
    }
    persons = persons.concat(person)
    res.status(201).json(person)
})


PORT = process.env.PORT || 3001

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`)
})