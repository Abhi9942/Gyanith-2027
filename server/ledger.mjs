// Monetary values are integer paise. Only order roots carry money, including
// when their other attendees belong to different colleges.
export const ledgerKinds=['payment_failed','refund_failed','refund_pending','refund_done','refund_request','order_review']
export function ledgerRows(rows,history){
  const byOrder=new Map()
  for(const log of history){
    if(!byOrder.has(log.actor))byOrder.set(log.actor,[])
    byOrder.get(log.actor).push(log)
  }
  return rows.map(r=>{
    const linked=r.orderid?.startsWith('group_')||false
    const logs=byOrder.get(linked?r.orderid.slice(6):r.id)||[]
    const failures=logs.filter(x=>x.kind==='payment_failed').map(x=>x.subject)
    const parts=logs.filter(x=>x.kind==='refund_done')
    const refunded=linked?0:r.status==='refunded'?r.fee:parts.reduce((a,x)=>a+Number(x.subject),0)
    const outstanding=logs.filter(x=>['refund_pending','refund_failed'].includes(x.kind)&&
      !parts.some(p=>p.id.slice(3)===x.id.slice(3)))
    const requested=logs.some(x=>x.kind==='refund_request')
    const refundState=r.status==='refunded'?'Refunded':
      outstanding.some(x=>x.kind==='refund_failed')?'Refund failed':
      outstanding.length?'Refund pending':parts.length?'Partial refund':requested?'Requested':''
    const review=logs.some(x=>x.kind==='order_review')&&['creating','pending'].includes(r.status)
    const status=review?'review':r.status==='pending'&&failures.length?'failed':r.status
    const captured=['paid','refunded'].includes(r.status)||r.status==='review'&&!!r.payment
    const net=captured&&!linked?r.fee-refunded:0
    return {...r,linked,status,refundRequested:requested,review,failures,refunded,net,refundState}
  })
}
