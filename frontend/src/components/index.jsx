import {useEffect,useRef} from 'react'
import {ArrowRight,ArrowLeft,X,LoaderCircle} from 'lucide-react'

export function Logo(){
  return <div className="flex items-center gap-2 font-extrabold text-[23px] tracking-[-.06em]">
    <svg className="text-lime w-8" viewBox="0 0 32 22" fill="currentColor" aria-hidden="true"><path d="M0 0h10l9 11-9 11H0l9-11zm13 0h10l9 11-9 11H13l9-11z"/></svg>Keep One
  </div>
}
export function Button({children,icon:Icon=ArrowRight,busy,...props}){
  return <button className="primary" disabled={busy} {...props}>
    {children}
    {busy ? <LoaderCircle className="animate-spin"/> : Icon && <Icon size={21} strokeWidth={2.4}/>}
  </button>
}
export function Back({onClick}) {
  return <button className="round" onClick={onClick} aria-label="Back"><ArrowLeft size={21}/></button>
}
export function Sheet({title,onClose,children}){
  const ref=useRef(null)
  useEffect(()=>{
    const element=ref.current
    element.showModal()
    return ()=>element.close()
  },[])
  return <dialog className="sheet" ref={ref} aria-labelledby="sheet-title" onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===ref.current)onClose()}}>
    <div className="sheet-body">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-[1.48rem] tracking-tight font-extrabold leading-tight" id="sheet-title">{title}</h2>
        <button className="round shrink-0" aria-label="Close" onClick={onClose}><X size={19}/></button>
      </div>
      {children}
    </div>
  </dialog>
}
