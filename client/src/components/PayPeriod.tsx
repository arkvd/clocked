interface Period {
  sum: string
  title: string
  className?: string
}

export default function PayPeriod({ sum, title, className }: Period) {
  return (
    <section>
      <h2 className="text-[13px] text-muted-foreground">{title} pay period</h2>
      <p
        className={`text-6xl font-semibold tracking-tighter tabular-nums ${className}`}
      >
        {sum}
        <span className="ml-1 text-2xl font-normal text-muted-foreground">
          h
        </span>
      </p>
    </section>
  )
}
