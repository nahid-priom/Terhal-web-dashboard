import Footer from '@/components/common/Footer'
import Header from '@/components/common/Header'
import Sidebar from '@/components/common/Sidebar'
import React from 'react'

export default function PanelLayout({children}:Readonly<{children:React.ReactNode}>) {
  return (
    <div>
    <Header />
    <div className="flex justify-start">
      <Sidebar />
      {children} 
    </div>
    <Footer />
    </div>
  )
}
