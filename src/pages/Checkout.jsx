import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, CreditCard, Landmark, Lock, Smartphone, XCircle } from 'lucide-react'
import { useCourse } from '../api/courses'
import { useCheckout } from '../api/payments'
import { LoadingState, ErrorState } from '../components/StateViews'
import { CourseCover, CategoryTag } from '../components/CourseCard'

const METHODS = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'netbanking', label: 'Net banking', icon: Landmark },
]
const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank']

const input = 'h-11 w-full rounded-lg border border-surface-dim bg-surface-container-lowest px-3 text-[15px] text-on-surface outline-none focus:border-primary'
const digits = (v) => v.replace(/\D/g, '')

function Checkout() {
  const { id } = useParams()
  const { data, isPending, isError, error, refetch } = useCourse(id)
  const checkout = useCheckout()
  const [method, setMethod] = useState('card')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' })
  const [upi, setUpi] = useState('')
  const [bank, setBank] = useState(BANKS[0])
  const [declined, setDeclined] = useState(false)
  const [processing, setProcessing] = useState(false)

  if (isPending) return <div className="mx-auto max-w-5xl px-8 py-20"><LoadingState /></div>
  if (isError) return <div className="mx-auto max-w-5xl px-8 py-20"><ErrorState message={error.message} onRetry={refetch} /></div>
  const course = data.data
  const price = course.price || 0

  const valid =
    method === 'card'
      ? digits(card.number).length === 16 && /^\d{2}\/\d{2}$/.test(card.expiry) && digits(card.cvc).length === 3 && card.name.trim().length > 1
      : method === 'upi'
        ? /^[\w.-]+@[\w]+$/.test(upi)
        : Boolean(bank)

  const pay = async (e) => {
    e.preventDefault()
    setDeclined(false)
    setProcessing(true)
    await new Promise((r) => setTimeout(r, 1200)) // feels like a real gateway round trip
    // demo: a card ending in 0002 is declined so the failure state can be shown
    if (method === 'card' && digits(card.number).endsWith('0002')) {
      setProcessing(false)
      setDeclined(true)
      return
    }
    checkout.mutate({ courseId: id, method }, { onSettled: () => setProcessing(false) })
  }

  const payment = checkout.data?.data?.payment

  if (payment) {
    return (
      <div className="min-h-[80vh] bg-surface px-6 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-surface-dim bg-surface-container-lowest p-8 text-center">
          <CheckCircle2 size={40} strokeWidth={1.5} className="mx-auto text-success" aria-hidden="true" />
          <h1 className="mt-4 font-display text-[32px] font-normal text-on-surface">You are enrolled</h1>
          <p className="mt-2 text-[15px] text-on-surface-variant">Payment received for {course.title}. A receipt is in your purchases.</p>
          <dl className="mt-6 divide-y divide-surface-dim rounded-xl border border-surface-dim text-left text-sm">
            {[
              ['Amount', `$${payment.amount}`],
              ['Method', METHODS.find((m) => m.id === payment.method)?.label],
              ['Reference', payment.reference],
              ['Date', new Date(payment.createdAt).toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between px-4 py-3">
                <dt className="text-on-surface-variant">{k}</dt>
                <dd className="font-mono text-on-surface">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex gap-2">
            <Link to="/student/purchases" className="flex h-11 flex-1 items-center justify-center rounded-lg border border-surface-dim text-sm font-medium text-on-surface hover:bg-surface-container-low">
              View receipt
            </Link>
            <Link to={`/student/courses/${id}`} className="flex h-11 flex-1 items-center justify-center rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover">
              Start learning
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const busy = processing || checkout.isPending

  return (
    <div className="min-h-screen bg-surface px-16 py-12 max-lg:px-6">
      <div className="mx-auto max-w-5xl">
        <Link to={`/courses/${id}`} className="inline-flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to course
        </Link>
        <h1 className="mt-4 font-display text-[36px] font-normal text-on-surface">Checkout</h1>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)_360px] gap-8 max-lg:grid-cols-1">
          <form onSubmit={pay} className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
            <h2 className="text-base font-medium text-on-surface">Payment method</h2>
            <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={method === m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-sm transition-colors ${
                    method === m.id ? 'border-primary bg-accent-design font-medium text-primary' : 'border-surface-dim text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <m.icon size={16} strokeWidth={1.5} aria-hidden="true" />
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {method === 'card' && (
                <>
                  <label className="block text-sm text-on-surface-variant">
                    Card number
                    <input
                      className={`${input} mt-1.5 font-mono`}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="1234 5678 9012 3456"
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: digits(e.target.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ') })}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="block text-sm text-on-surface-variant">
                      Expiry
                      <input
                        className={`${input} mt-1.5 font-mono`}
                        placeholder="MM/YY"
                        autoComplete="off"
                        value={card.expiry}
                        onChange={(e) => {
                          const d = digits(e.target.value).slice(0, 4)
                          setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d })
                        }}
                      />
                    </label>
                    <label className="block text-sm text-on-surface-variant">
                      CVC
                      <input className={`${input} mt-1.5 font-mono`} placeholder="123" autoComplete="off" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: digits(e.target.value).slice(0, 3) })} />
                    </label>
                  </div>
                  <label className="block text-sm text-on-surface-variant">
                    Name on card
                    <input className={`${input} mt-1.5`} autoComplete="off" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                  </label>
                </>
              )}
              {method === 'upi' && (
                <label className="block text-sm text-on-surface-variant">
                  UPI ID
                  <input className={`${input} mt-1.5 font-mono`} placeholder="name@bank" autoComplete="off" value={upi} onChange={(e) => setUpi(e.target.value.trim())} />
                </label>
              )}
              {method === 'netbanking' && (
                <label className="block text-sm text-on-surface-variant">
                  Bank
                  <select className={`${input} mt-1.5`} value={bank} onChange={(e) => setBank(e.target.value)}>
                    {BANKS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </label>
              )}
            </div>

            {declined && (
              <div role="alert" className="mt-5 flex gap-3 rounded-lg bg-red-50 p-3 text-sm text-error">
                <XCircle size={18} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                Your bank declined this payment. Try another card or pay with UPI.
              </div>
            )}
            {checkout.error && <p role="alert" className="mt-5 text-sm text-error">{checkout.error.message}</p>}

            <button
              type="submit"
              disabled={!valid || busy}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-[15px] font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              <Lock size={16} strokeWidth={1.5} aria-hidden="true" />
              {busy ? 'Processing payment' : `Pay $${price.toFixed(2)}`}
            </button>
            <p className="mt-3 text-center text-xs text-outline">Demo checkout. No money is charged and card details are not sent anywhere.</p>
          </form>

          <aside className="self-start overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
            <CourseCover course={course} className="aspect-[16/9]" />
            <div className="p-5">
              <CategoryTag category={course.category} />
              <p className="mt-3 text-[15px] font-medium text-on-surface">{course.title}</p>
              <p className="text-sm text-on-surface-variant">{course.teacherId?.name}</p>
              <dl className="mt-5 space-y-2 border-t border-surface-dim pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-on-surface-variant">Course</dt><dd className="font-mono tabular-nums">${price.toFixed(2)}</dd></div>
                <div className="flex justify-between"><dt className="text-on-surface-variant">Taxes</dt><dd className="font-mono tabular-nums">Included</dd></div>
                <div className="flex justify-between border-t border-surface-dim pt-2 font-medium"><dt>Total</dt><dd className="font-mono tabular-nums">${price.toFixed(2)}</dd></div>
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Checkout
