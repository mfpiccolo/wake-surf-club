import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import AdminPanel from './components/AdminPanel'
import UserInterface from './components/UserInterface'
import CalendarView from './components/CalendarView'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="text-xl font-bold text-gray-900">
                  Wake Surf Club
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <Link 
                  to="/admin" 
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<UserInterface />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/book" element={<BookSession />} />
            <Route path="/cancel" element={<CancelSession />} />
            <Route path="/session/next" element={<NextSession />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

function BookSession() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Book Your Session</h1>
        <p className="text-gray-600 mb-8">
          This page would normally be accessed via a signed link in your SMS invite.
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            <strong>Note:</strong> In a real implementation, this would be a signed link that automatically 
            identifies the friend and allows them to book with one click.
          </p>
        </div>
      </div>
    </div>
  )
}

function CancelSession() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Cancel Your Booking</h1>
        <p className="text-gray-600 mb-8">
          This page would normally be accessed via a signed link in your confirmation SMS.
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            <strong>Note:</strong> In a real implementation, this would be a signed link that automatically 
            identifies the friend and allows them to cancel their booking.
          </p>
        </div>
      </div>
    </div>
  )
}

function NextSession() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Next Session Info</h1>
        <p className="text-gray-600 mb-8">
          This would show information about the next Tuesday session.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800">
            <strong>API Endpoint:</strong> This would call /api/session/next to get session details.
          </p>
        </div>
      </div>
    </div>
  )
}

export default App