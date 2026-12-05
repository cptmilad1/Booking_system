function Layout({children}) {
  return (
    <div className="flex flex-col min-h-screen bg-[url('/assets/images/dashboard-background.jpg')] bg-cover bg-center bg-no-repeat">
        {children}
    </div>
  )
}

export default Layout