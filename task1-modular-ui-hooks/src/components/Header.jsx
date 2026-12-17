import s from './Header.module.css'
export default function Header({ title = 'Order Triage Tracker', children }) {
  return <header className={s.header}><h1>{title}</h1>{children}</header>
}