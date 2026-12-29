const { describe, test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const app = require('../app')
const supertest = require('supertest')
const mongoose = require('mongoose')
const User = require('../models/user')
const { usersInDB, initialUsers } = require('../tests/test_users_helper')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})
  await User.insertMany(initialUsers)
})

describe("create user", async () => {
  test("invalid - without password", async () => {

    const usersBefore = await usersInDB()

    const userWOPass = {
      "username": "user1",
      "name": "user name"
    }
    const response = await api
      .post("/api/users")
      .send(userWOPass)
      .expect(400)

    assert.strictEqual(response.body.error, "username and password are required")

    const usersAfter = await usersInDB()
    assert.strictEqual(usersAfter.length, usersBefore.length)
  })

  test("invalid - with short username", async () => {

    const usersBefore = await usersInDB()

    const userPass = {
      "username": "u",
      "name": "user name",
      "password": "userspass"
    }
    const response = await api
      .post("/api/users")
      .send(userPass)
      .expect(400)

    assert.strictEqual(response.body.error, "username and password should be atleast 3 characters long")

    const usersAfter = await usersInDB()
    assert.strictEqual(usersAfter.length, usersBefore.length)
  })
})


after(async () => {
  await mongoose.connection.close()
})