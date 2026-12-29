const User = require('../models/user')

const initialUsers = [
  {
    name: "name user",
    username: "username1",
    passwordHash: "$dummypasswordHash",
    blogs: []
  },
  {
    name: "name user2",
    username: "username2",
    passwordHash: "$dummypasswordHash2",
    blogs: []
  }
]

const usersInDB = async () => {
  const users = await User.find({})
  return users.map(user => user.toJSON())
}

module.exports = { initialUsers, usersInDB }