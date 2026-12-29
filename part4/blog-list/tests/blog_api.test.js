const { describe, test, after, beforeEach, before } = require('node:test')
const assert = require('node:assert')
const app = require('../app')
const supertest = require('supertest')
const mongoose = require('mongoose')
const User = require('../models/user')
const Blog = require('../models/blog')
const { initialBlogs, blogsInDB, getBlogByIDFromDB, nonExistentID } = require('./test_blogs_helper')
const bcrypt = require('bcrypt')
const api = supertest(app)
require('dotenv').config()

let testUserId, token

beforeEach(async () => {
  await Blog.deleteMany({})

  for (const blog of initialBlogs) {
    const blogToAdd = new Blog(blog)
    await blogToAdd.save()
  }

  await User.deleteMany({})
  const passwordHash = await bcrypt.hash(process.env.TEST_PASS, 10)
  const user = new User({ username: 'testuser', passwordHash })
  const savedUser = await user.save()
  testUserId = savedUser.id

  const response = await api.post('/api/login').send({ username: "testuser", password: process.env.TEST_PASS })
  token = response.body.token

})

describe('GET /api/blogs', () => {
  test('test get all format', async () => {
    const response = await api.get('/api/blogs')
    assert.deepStrictEqual(response.statusCode, 200)
    assert.match(response.headers['content-type'], /application\/json/)
  })

  test('test blogs length', async () => {
    const response = await api.get('/api/blogs')
    assert.deepStrictEqual(response.body.length, initialBlogs.length)
  })

  test('unique identifier is id and not _id', async () => {
    const response = await api.get('/api/blogs')
    assert.ok(response.body[0].id)
  })
})

describe('POST /api/blogs', () => {

  describe('valid payloads', () => {
    test('post request creates a blog', async () => {

      const newBlog = {
        title: "Hell yeah",
        author: "Akshay Kumar",
        url: "https://akshaykumar.com/",
        likes: 5,
      }

      console.log(token)

      const createdBlog = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)

      const blogsInDBNow = await blogsInDB()

      assert.strictEqual(blogsInDBNow.length, initialBlogs.length + 1)

      // verify blog content
      // make the DB blog in the format of the blog sent in post request
      let newBlogInDB = await getBlogByIDFromDB(createdBlog.body.id)
      delete newBlogInDB.id
      delete newBlogInDB.__v
      newBlogInDB.user = newBlogInDB.user.toString()

      newBlog.user = testUserId
      assert.deepStrictEqual(newBlogInDB, newBlog)
    })

    test('likes property defaults to 0', async () => {

      const newBlog = {
        title: "Hell yeah 0",
        author: "Sunny Deol",
        url: "https://sunnydeol.com/",
      }

      const createdBlog = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)

      // verify blog content
      // make the DB blog in the format of the blog sent in post request
      let newBlogInDB = await getBlogByIDFromDB(createdBlog.body.id)
      assert.deepStrictEqual(newBlogInDB.likes, 0)
    })
  })

  describe('invalid payloads', () => {
    test('400 if title is missing', async () => {
      const newBlog = {
        author: "Sunny Deol",
        url: "https://sunnydeol.com/",
        likes: 5
      }
      const createdBlog = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)

      assert.strictEqual(createdBlog.statusCode, 400)
    })

    test('400 if url is missing', async () => {
      const newBlog = {
        author: "Sunny Deol",
        title: "Sunny Deol 2",
        likes: 5
      }
      const createdBlog = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)

      assert.strictEqual(createdBlog.statusCode, 400)
    })
  })
})

describe('DELETE /api/blogs/:id', () => {

  test('delete valid id', async () => {

    const blogToDelete = new Blog({
      title: "React patterns",
      author: "Michael Chan",
      url: "https://reactpatterns.com/",
      likes: 7,
      user: testUserId
    })
    const createdBlog = await blogToDelete.save()

    const blogsInDBBefore = await blogsInDB()
    const response = await api.delete(`/api/blogs/${createdBlog.id}`).set('Authorization', `Bearer ${token}`)
    assert.strictEqual(response.statusCode, 204)

    const blogsInDBNow = await blogsInDB()
    assert.strictEqual(blogsInDBBefore.length - 1, blogsInDBNow.length)
  })

  test('delete invalid id', async () => {
    const invalidId = await nonExistentID()
    const response = await api.delete(`/api/blogs/${invalidId}`).set('Authorization', `Bearer ${token}`)
    assert.strictEqual(response.statusCode, 204)

    const blogsInDBNow = await blogsInDB()
    assert.strictEqual(initialBlogs.length, blogsInDBNow.length)
  })
})

describe('PUT /api/blogs/:id', () => {
  test('put valid id', async () => {
    const newLikes = { likes: 951 }

    const blogsInDBBefore = await blogsInDB()
    const idUpdate = blogsInDBBefore[0].id
    const response = await api.put(`/api/blogs/${idUpdate}`).send(newLikes)
    assert.strictEqual(response.statusCode, 200)

    const updatedBlog = await getBlogByIDFromDB(idUpdate)
    assert.strictEqual(updatedBlog.likes, 951)
  })

  test('put without likes', async () => {
    const newLikes = {}

    const blogsInDBBefore = await blogsInDB()
    const idUpdate = blogsInDBBefore[0].id
    const response = await api.put(`/api/blogs/${idUpdate}`).send(newLikes)
    assert.strictEqual(response.statusCode, 400)
  })

  test('put invalid id', async () => {
    const invalidId = await nonExistentID()
    const response = await api.put(`/api/blogs/${invalidId}`).send({ likes: 5 })

    assert.strictEqual(response.statusCode, 404)
  })
})

after(async () => {
  await mongoose.connection.close()
})