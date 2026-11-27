'use client'

import { useMemo, useState } from 'react'
import { ArrowLeftRight, ChevronDown, Circle, Crown, RotateCcw, Sparkles, Trophy, X } from 'lucide-react'

type Mark = 'X' | 'O'
type Mode = 'cpu' | 'duo'
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

function winnerOf(board: (Mark | null)[]) {
  for (const line of wins) if (board[line[0]] && board[line[0]] === board[line[1]] && board[line[1]] === board[line[2]]) return { mark: board[line[0]] as Mark, line }
  return null
}

function bestMove(board: (Mark | null)[]) {
  const open = board.map((value, index) => value ? -1 : index).filter((index) => index >= 0)
  for (const mark of ['O', 'X'] as Mark[]) for (const spot of open) {
    const next = [...board]; next[spot] = mark
    if (winnerOf(next)) return spot
  }
  if (open.includes(4)) return 4
  return open[Math.floor(Math.random() * open.length)]
}

export default function Page() {
  const [mode, setMode] = useState<Mode>('cpu')
  const [board, setBoard] = useState<(Mark | null)[]>(Array(9).fill(null))
  const [turn, setTurn] = useState<Mark>('X')
  const [score, setScore] = useState({ X: 0, O: 0, draws: 0 })
  const [round, setRound] = useState(1)
  const outcome = useMemo(() => winnerOf(board), [board])
  const draw = !outcome && board.every(Boolean)
  const finished = Boolean(outcome || draw)

  function move(index: number) {
    if (finished || board[index] || (mode === 'cpu' && turn === 'O')) return
    const next = [...board]; next[index] = turn
    const winner = winnerOf(next)
    setBoard(next)
    if (winner) setScore((old) => ({ ...old, [winner.mark]: old[winner.mark] + 1 }))
    else if (next.every(Boolean)) setScore((old) => ({ ...old, draws: old.draws + 1 }))
    else setTurn(turn === 'X' ? 'O' : 'X')
    if (mode === 'cpu' && !winner && !next.every(Boolean)) {
      const cpuBoard = [...next]
      const spot = bestMove(cpuBoard)
      if (spot !== undefined) {
        cpuBoard[spot] = 'O'
        const cpuWinner = winnerOf(cpuBoard)
        setBoard(cpuBoard)
        if (cpuWinner) setScore((old) => ({ ...old, O: old.O + 1 }))
        else if (cpuBoard.every(Boolean)) setScore((old) => ({ ...old, draws: old.draws + 1 }))
      }
      setTurn('X')
    }
  }

  function resetRound() { setBoard(Array(9).fill(null)); setTurn('X'); setRound((value) => value + 1) }
  function changeMode(next: Mode) { setMode(next); setBoard(Array(9).fill(null)); setTurn('X'); setRound(1); setScore({ X: 0, O: 0, draws: 0 }) }
  const status = outcome ? `${outcome.mark === 'X' ? 'You' : mode === 'cpu' ? 'CPU' : 'Player 2'} take the round` : draw ? 'A perfect stalemate' : mode === 'cpu' && turn === 'O' ? 'CPU is thinking…' : `${turn === 'X' ? mode === 'cpu' ? 'Your' : 'Player 1’s' : 'Player 2’s'} turn`

  return (
    <main className="game-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar"><a className="brand" href="#" aria-label="Sisira home"><span className="brand-mark"><X size={18} strokeWidth={3} /><Circle size={12} strokeWidth={3} /></span><span>Sisira</span></a><div className="top-note"><span className="live-dot" /> THE CLASSIC, REIMAGINED</div><button className="icon-button" aria-label="Switch game mode" onClick={() => changeMode(mode === 'cpu' ? 'duo' : 'cpu')}><ArrowLeftRight size={17} /></button></header>
      <section className="game-layout">
        <div className="intro"><div className="eyebrow"><Sparkles size={13} /> A tiny brain break</div><h1>Three in a row.<br /><span>One big</span> moment.</h1><p className="intro-copy">A little strategy, a little luck. Make your mark and see where the grid takes you.</p>
          <div className="mode-picker" role="group" aria-label="Choose game mode"><button onClick={() => changeMode('cpu')} className={mode === 'cpu' ? 'mode active' : 'mode'}><Sparkles size={15} /> Play solo</button><button onClick={() => changeMode('duo')} className={mode === 'duo' ? 'mode active' : 'mode'}><ArrowLeftRight size={15} /> Two players</button></div>
          <div className="how-card"><div className="how-icon"><Trophy size={17} /></div><div><strong>How to play</strong><p>Connect 3 of your marks in any direction to win. Easy to learn, impossible to stop.</p></div><ChevronDown size={15} className="how-chevron" /></div>
          <div className="round-note"><span className="round-line" /> ROUND {String(round).padStart(2, '0')} <span className="round-line" /></div>
        </div>
        <section className="play-card" aria-label="Tic-tac-toe game"><div className="card-top"><div><span className="card-label">NOW PLAYING</span><span className="game-name">{mode === 'cpu' ? 'You vs. CPU' : 'Friendly face-off'}</span></div><button className="reset-button" onClick={resetRound}><RotateCcw size={14} /> New round</button></div>
          <div className={`turn-banner ${finished ? 'is-finished' : ''}`} aria-live="polite"><div className="turn-avatar">{outcome ? <Crown size={17} /> : draw ? '↔' : turn === 'X' ? <X size={18} strokeWidth={3} /> : <Circle size={17} strokeWidth={3} />}</div><span>{status}</span>{!finished && <span className="turn-pulse" />}</div>
          <div className="board" role="grid" aria-label="Tic-tac-toe board">{board.map((cell, index) => <button key={index} role="gridcell" aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${cell ? `, ${cell}` : ', empty'}`} aria-disabled={Boolean(cell || finished || (mode === 'cpu' && turn === 'O'))} onClick={() => move(index)} className={`cell ${cell ? `cell-${cell.toLowerCase()}` : ''} ${outcome?.line.includes(index) ? 'cell-winner' : ''}`}><span>{cell === 'X' ? <X size={48} strokeWidth={2.5} /> : cell === 'O' ? <Circle size={43} strokeWidth={2.5} /> : <span className="cell-hint">+</span>}</span></button>)}</div>
          <div className="scoreboard"><div className="score-item"><span className="score-mark x-mark"><X size={15} strokeWidth={3} /></span><div><span className="score-name">{mode === 'cpu' ? 'YOU' : 'PLAYER 1'}</span><strong>{score.X}</strong></div></div><div className="score-divider"><span>{score.draws}</span><small>DRAWS</small></div><div className="score-item score-right"><span className="score-mark o-mark"><Circle size={14} strokeWidth={3} /></span><div><span className="score-name">{mode === 'cpu' ? 'CPU' : 'PLAYER 2'}</span><strong>{score.O}</strong></div></div></div>
          {finished && <button className="next-button" onClick={resetRound}>Play next round <span>→</span></button>}
        </section>
      </section>
      <footer className="footer"><span>MADE FOR YOUR NEXT LITTLE PAUSE</span><span>NO CLOCK. NO PRESSURE. JUST ONE MORE.</span></footer>
    </main>
  )
}
