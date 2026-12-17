import s from './Badge.module.css'
export default function Badge({ tone = 'active', children }) {
  return <span className={`${s.badge} ${s[tone]}`}>{children}</span>
}