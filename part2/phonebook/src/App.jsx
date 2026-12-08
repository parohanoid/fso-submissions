import { useState } from 'react'

const Person = ({ person }) => {
  return (
    <div>
      {person.name} {person.number}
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

const AllPersons = ({ persons }) => {
  return persons.map((person) => <Person person={person} key={person.name} />)
}

const App = () => {
  const [persons, setPersons] = useState([
    { name: 'Arto Hellas', number: '040-123456', id: 1 },
    { name: 'Ada Lovelace', number: '39-44-5323523', id: 2 },
    { name: 'Dan Abramov', number: '12-43-234345', id: 3 },
    { name: 'Mary Poppendieck', number: '39-23-6423122', id: 4 }
  ])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchKey, setSearchKey] = useState('')

  const handleNewName = (event) => {
    setNewName(event.target.value)
  }
  const handleNewNumber = (event) => {
    setNewNumber(event.target.value)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const newPerson = { name: newName, number: newNumber }

    if (persons.find((person) => person.name === newPerson.name)) {
      alert(`${newPerson.name} is already added to phonebook`)
    } else {
      setPersons(persons.concat(newPerson))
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

      <Filter searchKey={searchKey} setSearchKey={setSearchKey} />

      <Form addPerson={addPerson} name={[newName, handleNewName]} number={[newNumber, handleNewNumber]} />

      <h2>Numbers</h2>

      <AllPersons persons={search(searchKey)} />

    </div>
  )
}

export default App