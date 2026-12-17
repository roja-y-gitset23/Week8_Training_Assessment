import s from './Spinner.module.css'
export default function Spinner({ label = 'Loading orders' }) {
  return <div className={s.spinner} role="status" aria-label={label} />
}