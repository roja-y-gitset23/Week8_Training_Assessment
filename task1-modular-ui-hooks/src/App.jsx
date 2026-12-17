import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import OrderSummary from './components/OrderSummary.jsx'
import OrderTracker from './components/OrderTracker.jsx'
export default function App() {
  return (<><Header><OrderSummary /></Header><main><OrderTracker /></main><Footer /></>)
}