import Dashboard from './pages/Dashboard.jsx'
import OpenOrders from './pages/OpenOrders.jsx'
import Validate from './pages/Validate.jsx'
import TrackOrders from './pages/TrackOrders.jsx'

export const pages = [
  { name: 'Dashboard', hash: '#dashboard', Page: Dashboard },
  { name: 'Open Orders', hash: '#open-orders', Page: OpenOrders },
  { name: 'Validate', hash: '#validate', Page: Validate },
  { name: 'Track Orders', hash: '#track-orders', Page: TrackOrders },
]
