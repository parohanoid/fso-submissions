import { useState } from 'react'

const Button = ({ text, handleClick }) => <button onClick={handleClick}>{text}</button>

const StatisticLine = ({ text, value }) => <tr><td>{text}</td><td>{text == "positive" ? `${value} %` : value}</td></tr>

const Statistics = ({stats}) => {

  const [good, neutral, bad] = stats
  const total = good + bad + neutral
  const average = total == 0 ? 0 : (good - bad) / total
  const positive = total == 0 ? 0 : (good / total) * 100
  if (total > 0)  {
    return (
      <table>
        <tbody>
          <StatisticLine text={"good"} value={good} />
          <StatisticLine text={"neutral"} value={neutral} />
          <StatisticLine text={"bad"} value={bad} />
          <StatisticLine text={"all"} value={total} />
          <StatisticLine text={"average"} value={average} />
          <StatisticLine text={"positive"} value={positive} />
        </tbody>
      </table>
    )
  }
  else return "no feedback given"
}

const App = () => {
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)
  const [selected, setSelected] = useState(0)

  const anecdotes = [
    'If it hurts, do it more often.',
    'Adding manpower to a late software project makes it later!',
    'The first 90 percent of the code accounts for the first 90 percent of the development time...The remaining 10 percent of the code accounts for the other 90 percent of the development time.',
    'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    'Premature optimization is the root of all evil.',
    'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
    'Programming without an extremely heavy use of console.log is same as if a doctor would refuse to use x-rays or blood tests when diagnosing patients.',
    'The only way to go fast, is to go well.'
  ]

  const [votes, setVotes] = useState(Array(anecdotes.length).fill(0))

  const updateVotes = () => {
    const votesTemp = [...votes]
    votesTemp[selected] += 1
    setVotes(votesTemp)
  }

  console.log(votes)

  return (
    <>
      <h1>give feedback</h1>
      <Button text={"good"} handleClick={() => setGood(good+1)}></Button> 
      <Button text={"neutral"} handleClick={() => setNeutral(neutral+1)}></Button> 
      <Button text={"bad"} handleClick={() => setBad(bad+1)}></Button> 

      <h1>statistics</h1>
      <Statistics stats={[good, neutral, bad]} />

      <div>
        <h1>Anecdote of the Day</h1>
        {anecdotes[selected]}
        <br></br>
        <Button text={"Vote"} handleClick={updateVotes}/>
        <Button text={"Next Anecdote"} handleClick={() => setSelected(Math.floor(Math.random() * anecdotes.length))}/>
        <h1>Anecdote with Most votes</h1>
        {anecdotes[votes.indexOf(Math.max(...votes))]}
      </div>
    </>
  )
}

export default App
