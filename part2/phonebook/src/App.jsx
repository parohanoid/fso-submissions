import { useEffect, useState } from 'react'
import personService from './services/personService'

const Notification = ({ notification }) => {
    const notificationStyle = {
        color: 'green',
        background: 'lightgrey',
        fontSize: '20px',
        borderStyle: 'solid',
        borderRadius: '5px',
        padding: '10px',
        marginBottom: '10px'
    }
    if (notification === null) {
        return null
    }
    const [isGood, message] = notification
    return (
        <div style={isGood ? notificationStyle : { ...notificationStyle, color: 'red' }}>
            {message}
        </div>
    )
}

const Form = ({ addPerson, name, number }) => {
    const [newName, handleNewName] = name
    const [newNumber, handleNewNumber] = number
    return (
        <form onSubmit={addPerson}>
            <h2>add a new</h2>
            <div>
                name: <input value={newName} onChange={handleNewName} />
            </div>
            <div>
                number: <input value={newNumber} onChange={handleNewNumber} />
            </div>
            <div>
                <button type="submit">add</button>
            </div>
        </form>
    )
}

const Filter = ({ searchKey, setSearchKey }) => {
    return (
        <input type="text" value={searchKey} onChange={(e) => setSearchKey(e.target.value)} />
    )
}

const AllPersons = ({ persons, setPersons }) => {
    const handleDelete = (person) => {
        const deleteId = person.id
        if (window.confirm(`delete ${person.name}?`)) {
            personService.deletePerson(deleteId)
            setPersons(persons.filter((person) => person.id !== deleteId))
        }
    }
    return persons.map((person) => <Person person={person} key={person.name} handleDelete={handleDelete} />)
}

const Person = ({ person, handleDelete }) => {
    return (
        <div>
            {person.name} {person.number} <button onClick={() => handleDelete(person)}>delete</button>
        </div>
    )
}

const App = () => {
    const [persons, setPersons] = useState(null)
    const [newName, setNewName] = useState('')
    const [newNumber, setNewNumber] = useState('')
    const [searchKey, setSearchKey] = useState('')
    const [notification, setNotification] = useState(null)

    const hook = () => {
        const eventHandler = (initialPersons) => {
            setPersons(initialPersons)
        }
        personService.getAll().then(eventHandler)
    }

    useEffect(hook, [])

    if (!persons) {
        return null
    }

    const handleNewName = (event) => {
        setNewName(event.target.value)
    }
    const handleNewNumber = (event) => {
        setNewNumber(event.target.value)
    }

    const addPerson = (event) => {
        event.preventDefault()

        const newPerson = { name: newName, number: newNumber }

        const existingPerson = persons.find((person) => person.name === newPerson.name)

        if (existingPerson
            &&
            (window.confirm(`${newPerson.name} is already added to phonebook, replace the old number with a new one?`))) {
            personService.updatePerson(existingPerson.id, newPerson).then(
                returnedPerson => {
                    setPersons(persons.map(p => p.name === returnedPerson.name ? returnedPerson : p))
                    setNotification([true, `Updated ${newPerson.name}`])
                }
            ).catch(() => setNotification([false, `Imformation of ${newPerson.name} has already been removed from the server`]))
            setTimeout(() => setNotification(null), 4000)
        } else {
            personService.addPerson(newPerson)
                .then((returnedPerson) => {
                    setPersons(persons.concat(returnedPerson))
                    setNotification([true, `Added ${newPerson.name}`])
                })
                .catch(e => {
                    console.log(e)
                    setNotification([false, e.response.data.error])
                })

            setTimeout(() => setNotification(null), 4000)
        }
        setNewName('')
        setNewNumber('')
    }

    const search = (searchKey) => {
        return searchKey === '' ? persons : persons.filter((person) => person.name.toLowerCase().includes(searchKey.toLowerCase()))
    }

    return (
        <div>
            <h2>Phonebook</h2>

            <Notification notification={notification} />

            <Filter searchKey={searchKey} setSearchKey={setSearchKey} />

            <Form addPerson={addPerson} name={[newName, handleNewName]} number={[newNumber, handleNewNumber]} />

            <h2>Numbers</h2>

            <AllPersons persons={search(searchKey)} setPersons={setPersons} />

        </div>
    )
}

export default App