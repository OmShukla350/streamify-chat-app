import React from 'react'
import { Navigate, Route, Routes } from 'react-router'
import HomePage from './pages/HomePage'
import SignUpPage from './pages/SignUpPage'
import LoginPage from './pages/LoginPage'
import CallPage from './pages/CallPage'
import ChatPage from './pages/ChatPage'
import OnboardingPage from './pages/OnboardingPage'
import { Toaster } from 'react-hot-toast'
import {  useQuery } from '@tanstack/react-query'
import { axiosInstance } from './lib/axios.js'
import PageLoader from './components/PageLoader.jsx'
import { getAuthUser } from './lib/api.js'
import useAuthUser from './hooks/useAuthUser.js'
import Layout from './components/Layout.jsx'
import { useThemeStore } from './store/useThemeStore.js'
import NotificationsPage from './pages/NotificationsPage.jsx'


const App = () => {

  // tanstack query is used for data fetching and caching
  // it is not used in this file directly, but it is available for use in the app
  // Its main purpose is to manage server state in the app
  // and provide a consistent way to handle data fetching, caching, and synchronization
  // It is used in the pages to fetch data from the server and display it in the UI
  // The QueryClientProvider wraps the entire app to provide the query client to all components

  // We use useQueries with get requests to fetch data from the server
  // This allows us to fetch multiple resources in parallel and manage their loading states
  // we use mutation for post requests to create or update data on the server


  // const {theme} = useThemeStore();
  const {isLoading, authUser} = useAuthUser();
  console.log("isLoading:", isLoading);
console.log("authUser:", authUser);
console.log("isAuthenticated:", Boolean(authUser));
console.log("isOnboarded:", authUser?.isOnboarded);

  const isAuthenticated = Boolean(authUser);
  const isOnboarded = Boolean(authUser?.isOnboarded);
  const {theme} = useThemeStore();

  if(isLoading){
    return <PageLoader/>
  }
  return (
//zustand is used for theme management
// the theme is stored in local storage and is applied to the app
// the theme can be changed by the user and is persisted across sessions
    <div className="h-screen" data-theme = {theme}>
      <Routes> <Route
          path="/"
          element={
            isAuthenticated && isOnboarded ? (
              <Layout showSidebar={true}>
                <HomePage />
                </Layout>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            !isAuthenticated ? <SignUpPage /> : <Navigate to={isOnboarded ? "/" : "/onboarding"} />
          }
        />
        <Route
          path="/login"
          element={
            !isAuthenticated ? <LoginPage /> : <Navigate to={isOnboarded ? "/" : "/onboarding"} />
          }
        />
          <Route
          path="/call/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <CallPage />
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
          <Route
          path="/chat/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <Layout showSidebar={false}>
                <ChatPage />
              </Layout>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
          <Route
          path="/onboarding"
          element={
            isAuthenticated ? (
              !isOnboarded ? (
                <OnboardingPage />
              ) : (
                <Navigate to="/" />
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
         <Route
          path="/notifications"
          element={
            isAuthenticated && isOnboarded ? (
              <Layout showSidebar={true}>
                <NotificationsPage />
              </Layout>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
      </Routes>
      <Toaster/>
    </div>
  )
}

export default App
