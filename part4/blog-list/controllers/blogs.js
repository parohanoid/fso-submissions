const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', {blogs: 0})
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const receivedBlog = request.body
  const user = request.user

  receivedBlog.likes = request.body.likes || 0

  if (!request.body.url || !request.body.title) {
    return response.status(400).end()
  }

  receivedBlog.user = user.id

  const blog = new Blog(receivedBlog)
  const result = await blog.save()

  user.blogs = user.blogs.concat(result.id)

  await user.save()

  response.status(201).json(result)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user
  const blogToDelete = await Blog.findById(request.params.id)

  if (!blogToDelete) {
    return response.status(204).json({ error: "Blog doesn't exist" })
  }

  if (!user || user.id !== blogToDelete.user.toString()) {
    return response.status(400).json({ error: 'UserId missing or not valid' })
  }

  await Blog.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

blogsRouter.put('/:id', async (request, response) => {
  const blogToUpdate = await Blog.findById(request.params.id)

  if (!request.body.likes) {
    return response.status(400).send({error: 'likes required'}).end()
  }

  if (!blogToUpdate) {
    return response.status(404).end()
  } else {
    blogToUpdate.likes = request.body.likes
    const result = await blogToUpdate.save()
    response.status(200).send(result)
  }
})

module.exports = blogsRouter
