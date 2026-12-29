// Isolate each staged write set and model commit conflicts between requests.
export function mockTransactions(TablesDB,rows){
 const pending=new Map()
 let seq=0,revision=0
 const api=TablesDB.prototype
 api.createTransaction=async()=>{
  const $id='tx'+(++seq)
  pending.set($id,{revision,data:structuredClone(rows)})
  return {$id}
 }
 api.updateTransaction=async({transactionId,commit})=>{
  const tx=pending.get(transactionId)
  pending.delete(transactionId)
  if(!commit)return
  if(!tx||tx.revision!==revision)throw {code:409}
  if(api.failCommit){api.failCommit=false;throw {code:500}}
  revision++
  Object.assign(rows,tx.data)
 }
 for(const name of ['getRow','listRows','createRow','updateRow','deleteRow']){
  const original=api[name]
  api[name]=async function(params){
   const {transactionId,tableId,rowId,data,queries}=params
   if(!transactionId)return original.call(this,params)
   const table=pending.get(transactionId).data[tableId]
   switch(name){
    case 'getRow':return table.get(rowId)
    case 'listRows':return {rows:[...table.values()].filter(r=>queries.every(q=>{
     const f=JSON.parse(q);return f.method!=='equal'||f.values.includes(r[f.attribute])
    }))}
    case 'createRow':
     if(table.has(rowId))throw {code:409}
     return table.set(rowId,{$id:rowId,...data})
    case 'updateRow':return Object.assign(table.get(rowId),data)
    case 'deleteRow':return table.delete(rowId)
   }
  }
 }
}
