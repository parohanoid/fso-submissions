const Course = ({course}) => {
  return (
    <>
      <Header courseName={course.name} />
      <Content parts={course.parts} />
      <Total parts={course.parts} />
    </>  
  )
}


const Header = (props) => <h1>{props.courseName}</h1>

const Content = (props) => (
  <div>
    {props.parts.map(part => <Part part={part} key={part.id}/>)}
  </div>
)

const Part = (props) => (
  <p>
    {props.part.name} {props.part.exercises}
  </p>
)

const Total = ({parts}) => {
  let sum = parts.reduce((sum, part) => sum + part.exercises, 0)
  return <p>Number of exercises {sum}</p>
}

export default Course