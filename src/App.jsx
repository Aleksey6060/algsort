import { useState } from 'react'
import SecretSettings from './components/SecretSettings'
import Sidebar, { AppHeader } from './components/Sidebar'
import SortingView from './components/SortingView'
import TreeView from './components/TreeView'

const SORTING_TABS = ['bubble', 'quick', 'merge']

export default function App() {
  const [tab, setTab] = useState('bubble')
  const isSorting = SORTING_TABS.includes(tab)

  return (
    <div className="app-bg min-h-screen">
      <AppHeader />
      <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-start">
        <Sidebar active={tab} onChange={setTab} />
        <main className="min-w-0 flex-1 pb-8">
          {isSorting ? (
            <SortingView key={tab} algorithm={tab} />
          ) : (
            <TreeView key={tab} mode={tab} />
          )}
        </main>
      </div>
      <SecretSettings />
    </div>
  )
}
