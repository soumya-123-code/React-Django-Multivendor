import { AppRoutes } from './routes'
import Toast from '../components/ui/Toast'

function AuthProvider({ children }) { return children }
function QueryProvider({ children }) { return children }
function ThemeProvider({ children }) { return children }

export const providers = [AuthProvider, QueryProvider, ThemeProvider]

export default function App() {
  let tree = <><AppRoutes /><Toast /></>
  for (let i = providers.length - 1; i >= 0; i--) {
    const P = providers[i]
    tree = <P>{tree}</P>
  }
  return tree
}
