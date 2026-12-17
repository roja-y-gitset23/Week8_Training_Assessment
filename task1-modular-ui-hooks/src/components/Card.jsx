import s from './Card.module.css'
export default function Card({ title = 'Untitled order', children }) {
  return <article className={s.card}><h3>{title}</h3>{children}</article>
}