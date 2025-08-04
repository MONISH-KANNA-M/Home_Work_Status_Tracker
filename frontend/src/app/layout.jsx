import { AuthProvider } from '../context/AuthContext';
import { SocketProvider } from '../context/SocketContext';
import '../styles/globals.css';

export const metadata = {
  title: 'Homework Status Tracker',
  description: 'Track homework submissions and status in real-time',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <SocketProvider>
            {children}
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}