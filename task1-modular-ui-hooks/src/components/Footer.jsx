import s from './Footer.module.css'
export default function Footer({ text = 'Week 8 · Task 1' }) {
  return <footer className={s.footer}>{text}</footer>
}