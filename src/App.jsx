import React, { useEffect, useState } from 'react'

const FILTERS = ['All', 'Active', 'Completed']
const PRIORITIES = ['Low', 'Medium', 'High']
const PRIORITY_STYLE = {
  High: 'bg-red-100 text-red-600',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-green-100 text-green-700',
}

const App = () => {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [filter, setFilter] = useState('All')
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks')
    return saved ? JSON.parse(saved) : []
  })
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  // Derived values: calculated from state, so they are never stored
  const visibleTasks = tasks.filter(
    (t) => filter === 'All' || (filter === 'Active' && !t.done) || (filter === 'Completed' && t.done)
  )
  const remaining = tasks.filter((t) => !t.done).length
  const completedCount = tasks.length - remaining

  function handleSubmit(e) {
    e.preventDefault()
    if (title.trim() === '') return

    const newTask = { id: Date.now(), text: title.trim(), done: false, priority }
    setTasks([newTask, ...tasks])
    setTitle('')
  }

  function handleDelete(id) {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  function handleToggle(id) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  function handleSave(id) {
    if (editText.trim() === '') return
    setTasks(tasks.map((t) => (t.id === id ? { ...t, text: editText.trim() } : t)))
    setEditingId(null)
  }

  function clearCompleted() {
    setTasks(tasks.filter((t) => !t.done))
  }

  return (
    <div className='min-h-screen'>
      <div className='bg-purple-600 h-52 sm:h-60'></div>

      <div className='relative z-10 mx-auto -mt-36 sm:-mt-44 flex w-full max-w-lg flex-col gap-3 px-4 pb-10'>
        <h1 className='text-4xl sm:text-5xl text-white font-bold'>TO DO</h1>

        {/* Add form */}
        <form onSubmit={handleSubmit} className='flex gap-2'>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className='bg-white pl-5 flex-1 min-w-0 h-14 text-xl sm:text-2xl rounded outline-none text-gray-500'
            type='text'
            placeholder='Type Here'
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label='Priority'
            className='bg-white h-14 rounded px-2 text-gray-500 font-semibold outline-none cursor-pointer'
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </form>

        {/* Task card */}
        <div className='flex min-h-80 max-h-[70vh] flex-col overflow-hidden rounded bg-white shadow-2xl'>
          <div className='flex-1 overflow-y-auto'>
            {visibleTasks.length === 0 && (
              <p className='mt-5 text-center text-xl font-semibold text-gray-500'>
                {tasks.length === 0 ? 'No Tasks Yet' : `No ${filter.toLowerCase()} tasks`}
              </p>
            )}

            <ul className='divide-y divide-gray-300'>
              {visibleTasks.map((task) => (
                <li key={task.id} className='flex items-center gap-3 py-4 pl-5 pr-3 text-lg font-semibold text-gray-500'>
                  <input
                    type='checkbox'
                    checked={task.done}
                    onChange={() => handleToggle(task.id)}
                    aria-label={`Mark "${task.text}" as done`}
                    className='h-5 w-5 shrink-0 cursor-pointer accent-purple-600'
                  />

                  {task.id === editingId ? (
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave(task.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      className='min-w-0 flex-1 rounded border px-2 py-1 outline-none'
                      autoFocus
                      type='text'
                    />
                  ) : (
                    <span
                      onClick={() => handleToggle(task.id)}
                      className={'min-w-0 flex-1 cursor-pointer break-words ' + (task.done ? 'line-through text-gray-300' : '')}
                    >
                      {task.text}
                    </span>
                  )}

                  <span
                    className={
                      'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ' +
                      PRIORITY_STYLE[task.priority || 'Medium']
                    }
                  >
                    {task.priority || 'Medium'}
                  </span>

                  <div className='flex shrink-0 items-center'>
                    <button
                      onClick={() => {
                        setEditingId(task.id)
                        setEditText(task.text)
                      }}
                      aria-label='Edit task'
                      className='px-2'
                    >
                      ✏️
                    </button>
                    <button onClick={() => handleDelete(task.id)} aria-label='Delete task' className='text-2xl font-bold text-red-400'>
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer: counter, filters, clear */}
          {tasks.length > 0 && (
            <div className='flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-5 py-3 text-sm text-gray-500'>
              <span>
                {remaining} {remaining === 1 ? 'task' : 'tasks'} left
              </span>

              <div className='flex gap-1'>
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={
                      'rounded px-2.5 py-1 font-semibold ' +
                      (filter === f ? 'bg-purple-600 text-white' : 'hover:bg-gray-100')
                    }
                  >
                    {f}
                  </button>
                ))}
              </div>

              {completedCount > 0 && (
                <button onClick={clearCompleted} className='font-semibold text-red-400 hover:text-red-500'>
                  Clear completed
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App