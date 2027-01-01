import {createContext,useContext,useState,type ReactNode} from 'react'
import type {Item} from '../utils/agenda'
import type {Card} from '../utils/recall'
import {restore} from '../utils/backup'

function useData(){
  const [items,setItems]=useState<Item[]>([])
  const [cards,setCards]=useState<Card[]>([])
  const [version,change]=useState(0)
  function load(raw:string){
    const data=restore(raw)
    if(!confirm('Replace classes, exams, assignments and cards in this tab? This clears card attempts.'))return false
    setItems(data.items)
    setCards(data.cards)
    change(v=>v+1)
    return true
  }
  return {items,setItems,cards,setCards,version,load,exportData:()=>JSON.stringify({version:1,items,cards})}
}
const Context=createContext<ReturnType<typeof useData>|null>(null)
export const useAcademic=()=>useContext(Context)!
export function AcademicProvider({children}:{children:ReactNode}){
  return <Context.Provider value={useData()}>{children}</Context.Provider>
}
export function Files(){
  const {exportData,load}=useAcademic()
  const [message,say]=useState('')
  return <details><summary>Save or restore your study data</summary>
    <p>Includes classes, exams, assignments and cards. Keep this unencrypted file private.</p>
    <button onClick={()=>{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([exportData()],{type:'application/json'}))
      a.download='bloom-study.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    }}>Download study data</button>
    <label>Restore study data<input type="file" accept=".json" onChange={async e=>{
      const file=e.target.files?.[0]
      e.target.value=''
      if(!file)return
      try{
        if(file.size>6000000)throw Error()
        say(load(await file.text())?'Study data restored.':'Restore cancelled.')
      }catch{say('Invalid file. Nothing was replaced.')}
    }}/></label><p role="status">{message}</p>
  </details>
}
