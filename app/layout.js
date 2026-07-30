import './globals.css'

export const metadata = {
  title: 'AfriSats',
  description: 'Borderless Digital Marketplace',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark bg-gray-900">
      <body className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 text-white font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
