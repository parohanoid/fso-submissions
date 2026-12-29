const { countBy, groupBy, mapValues } = require('lodash')

const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  let sum = 0
  blogs.forEach(blog => {
    sum = sum + blog.likes
  });
  return sum
}

const favoriteBlog = (blogs) => {
  return blogs.length === 0
            ? undefined
            : blogs.reduce((acc, n) => acc.likes > n.likes ? acc : n, blogs[0])
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) { return undefined }
  else {
    const authors = countBy(blogs, 'author')
    const mostBlogAuthor = Object.entries(authors).reduce((acc, n) => acc[1] > n[1] ? acc : n, [undefined, 0])
    return {
      author: mostBlogAuthor[0],
      blogs: mostBlogAuthor[1]
    }
  }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) { return undefined }
  
  const authorByLikes = mapValues(groupBy(blogs, 'author'), 
    blogsByOne => {
        return blogsByOne.reduce(
          (acc, n) => acc + n.likes, 0
        )
    }
  )

  const mostLikesAuthor = Object.entries(authorByLikes).reduce((acc, n) => acc[1] > n[1] ? acc : n, [undefined, 0])

  return {
    author: mostLikesAuthor[0],
    likes: mostLikesAuthor[1]
  }

}

module.exports = {
  dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes
}