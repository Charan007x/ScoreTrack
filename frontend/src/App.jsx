import { useState } from 'react'
import AdminDashboard from './components/AdminDashboard'
import UserView from './components/UserView'
import { Button } from './components/ui/button'
import DarkModeToggle from './components/ui/DarkModeToggle'

function App() {
  const [currentView, setCurrentView] = useState('admin') // 'admin' or 'user'
  const [isLoggedIn, setIsLoggedIn] = useState(true) // Mock authentication state

  const handleLogin = () => {
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:bg-dark-primary dark:from-dark-primary dark:to-dark-secondary">
      <DarkModeToggle />
      {/* Modern Glossy Navbar */}
      <header className="bg-white bg-opacity-80 backdrop-blur-md shadow-lg border-b border-gray-200 sticky top-0 z-50 dark:bg-dark-secondary dark:bg-opacity-90 dark:border-dark-accent dark:shadow-neon">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            {/* Logo and Brand */}
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="text-3xl bg-gradient-to-r from-blue-500 to-purple-600 text-transparent bg-clip-text">📊</div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-700 text-transparent bg-clip-text dark:from-dark-text dark:to-dark-highlight">ScoreTrack</h1>
                </div>
              </div>
            </div>
            
            {/* Navigation */}
            <nav className="flex items-center space-x-4">
              {!isLoggedIn ? (
                <Button onClick={handleLogin} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-md hover:shadow-lg transition-all duration-300 text-white">
                  Login
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => setCurrentView('admin')}
                    variant={currentView === 'admin' ? 'default' : 'ghost'}
                    className={`flex items-center space-x-2 transition-all duration-300 ${currentView === 'admin' ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-md text-white' : 'hover:text-blue-600'}`}
                  >
                    <span>⚙️</span>
                    <span>Dashboard</span>
                  </Button>
                  <Button
                    onClick={() => setCurrentView('user')}
                    variant={currentView === 'user' ? 'default' : 'ghost'}
                    className={`flex items-center space-x-2 transition-all duration-300 ${currentView === 'user' ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-md text-white' : 'hover:text-blue-600'}`}
                  >
                    <span>👥</span>
                    <span>View Data</span>
                  </Button>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="text-red-600 border-red-600 hover:bg-red-50 shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    Logout
                  </Button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {!isLoggedIn ? (
          <div className="flex items-center justify-center min-h-96">
            <div className="text-center">
              <div className="text-6xl mb-4">🔐</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
              <p className="text-gray-600 mb-6">You need to login to access the application</p>
              <Button onClick={handleLogin} className="bg-blue-600 hover:bg-blue-700">
                Login to Continue
              </Button>
            </div>
          </div>
        ) : (
          <>
            {currentView === 'admin' && <AdminDashboard />}
            {currentView === 'user' && <UserView />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2025 ScoreTrack - SCOPE CLUB
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
