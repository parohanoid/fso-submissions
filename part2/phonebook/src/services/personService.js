import { useEffect, useState } from 'react'
import axios from 'axios'

const baseUrl = "http://localhost:3001/persons"

const getAll = () => {
    return axios.get(baseUrl).then((r) => r.data)
}

const addPerson = (person) => {
    return axios.post(baseUrl, person).then((r) => r.data)
}

const deletePerson = (id) => {
    return axios.delete(`${baseUrl}/${id}`)
}

const updatePerson = (id, person) => {
    return axios.put(`${baseUrl}/${id}`, person).then(r => r.data)
}

export default {getAll, addPerson, deletePerson, updatePerson}