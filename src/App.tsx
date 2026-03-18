import { useState } from 'react'
import './App.css'

function App() {
  const [display, setDisplay] = useState('0')
  const [prevValue, setPrevValue] = useState<number | null>(null)
  const [operator, setOperator] = useState<string | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const clear = () => {
    setDisplay('0')
    setPrevValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }

  const toggleSign = () => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }

  const inputPercent = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const performOperation = (nextOperator: string) => {
    const current = parseFloat(display)

    if (prevValue !== null && operator && !waitingForOperand) {
      let result: number
      switch (operator) {
        case '+': result = prevValue + current; break
        case '-': result = prevValue - current; break
        case '×': result = prevValue * current; break
        case '÷': result = current !== 0 ? prevValue / current : 0; break
        default: result = current
      }
      setDisplay(String(parseFloat(result.toFixed(10))))
      setPrevValue(result)
    } else {
      setPrevValue(current)
    }

    setOperator(nextOperator === '=' ? null : nextOperator)
    setWaitingForOperand(true)
  }

  const buttons = [
    ['AC', '+/-', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '='],
  ]

  const handleClick = (btn: string) => {
    if (btn >= '0' && btn <= '9') return inputDigit(btn)
    if (btn === '.') return inputDot()
    if (btn === 'AC') return clear()
    if (btn === '+/-') return toggleSign()
    if (btn === '%') return inputPercent()
    return performOperation(btn)
  }

  const getButtonClass = (btn: string) => {
    const classes = ['btn']
    if (['+', '-', '×', '÷', '='].includes(btn)) {
      classes.push('btn-operator')
      if (btn === operator && waitingForOperand && btn !== '=') {
        classes.push('btn-active')
      }
    } else if (['AC', '+/-', '%'].includes(btn)) {
      classes.push('btn-function')
    }
    if (btn === '0') classes.push('btn-zero')
    return classes.join(' ')
  }

  return (
    <div className="calculator">
      <div className="display">
        <div className="display-value">{display}</div>
      </div>
      <div className="buttons">
        {buttons.map((row, i) => (
          <div key={i} className="btn-row">
            {row.map((btn) => (
              <button
                key={btn}
                className={getButtonClass(btn)}
                onClick={() => handleClick(btn)}
              >
                {btn}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
