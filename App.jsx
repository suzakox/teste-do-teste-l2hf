import React, {useState, useMemo} from 'react'
import sampleRecipes from './recipes_sample.json'
function sumNeeded(plan, recipes){
  const needed = {}
  for(const p of plan){
    const r = recipes.find(x => x.id === p.recipeId)
    if(!r) continue
    for(const ing of r.ingredients){
      needed[ing.itemId] = (needed[ing.itemId]||0) + ing.qty * p.qty
    }
  }
  return needed
}
export default function App(){
  const [recipes, setRecipes] = useState(sampleRecipes)
  const [query, setQuery] = useState('')
  const [plan, setPlan] = useState([])
  const [owned, setOwned] = useState({})
  const results = useMemo(()=>{
    const q = query.trim().toLowerCase()
    if(!q) return recipes
    return recipes.filter(r => (r.name||'').toLowerCase().includes(q) || String(r.id).includes(q))
  },[recipes,query])
  function addToPlan(id, qty){
    qty = Math.max(1, Math.floor(qty))
    setPlan(prev => {
      const ex = prev.find(p => p.recipeId === id)
      if(ex) return prev.map(p => p.recipeId===id ? {...p, qty: p.qty+qty} : p)
      return [...prev, {recipeId:id, qty}]
    })
  }
  function removeFromPlan(id){
    setPlan(prev => prev.filter(p => p.recipeId !== id))
  }
  const aggregated = useMemo(()=> sumNeeded(plan, recipes), [plan, recipes])
  const neededAfterOwned = useMemo(()=>{
    const out = {}
    for(const [id,qty] of Object.entries(aggregated)){
      const have = owned[id] || 0
      const rem = Math.max(0, qty - have)
      if(rem>0) out[id] = { qty: rem, have }
    }
    return out
  }, [aggregated, owned])
  const craftsPossible = useMemo(()=>{
    const res = {}
    for(const p of plan){
      const r = recipes.find(x=>x.id===p.recipeId)
      if(!r) continue
      let limit = Infinity
      for(const ing of r.ingredients){
        const av = owned[ing.itemId] || 0
        const per = ing.qty || 0
        if(per===0) continue
        limit = Math.min(limit, Math.floor(av / per))
      }
      if(limit===Infinity) limit = 0
      res[p.recipeId] = limit
    }
    return res
  }, [plan, recipes, owned])
  function setOwnedQty(itemId, qty){
    qty = Math.max(0, Math.floor(qty))
    setOwned(prev => {
      const next = {...prev}
      if(qty<=0) delete next[itemId]
      else next[itemId] = qty
      return next
    })
  }
  async function handleUpload(e){
    const f = e.target.files[0]
    if(!f) return
    try{
      const text = await f.text()
      const parsed = JSON.parse(text)
      if(Array.isArray(parsed)) setRecipes(parsed)
      else alert('JSON inválido: espere um array de recipes.')
    }catch(err){
      alert('Falha ao ler JSON: ' + err.message)
    }
  }
  return (
    <div className="container">
      <div className="header">
        <div className="logo">L2</div>
        <div>
          <div className="title">Calculadora de Craft — Lineage II (High Five)</div>
          <div className="sub">Edição temática — Alucard • Carregue recipes, planeje crafts e acompanhe materiais.</div>
        </div>
      </div>
      <div className="grid">
        <div>
          <div className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
              <div style={{fontWeight:700}}>Procurar Receitas</div>
              <div className="small">Receitas carregadas: {recipes.length}</div>
            </div>
            <div className="search">
              <input className="input" placeholder="procure por nome ou id..." value={query} onChange={e=>setQuery(e.target.value)} />
              <input type="file" accept=".json" onChange={handleUpload} style={{display:'none'}} id="fileUpload"/>
              <label htmlFor="fileUpload" className="btn" style={{padding:'8px 12px'}}>Upload JSON</label>
            </div>
            <div className="recipe-list">
              {results.map(r => (
                <div key={r.id} className="recipe-item">
                  <div className="recipe-meta">
                    <div style={{fontWeight:700}}>{r.name} <span className="small">#{r.id}</span></div>
                    <div className="small">Ingredientes: {r.ingredients.length} • Chance: {r.successRate ?? '—'}%</div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end'}}>
                    <input type="number" defaultValue={1} min={1} id={'qty-'+r.id} style={{width:72,padding:6,borderRadius:6}} />
                    <button className="btn" onClick={()=>{const el = document.getElementById('qty-'+r.id); const q = el ? parseInt(el.value||'1',10):1; addToPlan(r.id, q)}}>Adicionar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{marginTop:12}}>
            <div style={{fontWeight:700,marginBottom:8}}>Plano de Crafts</div>
            {plan.length===0 && <div className="small">Nenhuma receita adicionada.</div>}
            {plan.map(p=>{const r = recipes.find(x=>x.id===p.recipeId); return (
                <div key={p.recipeId} className="plan-item">
                  <div>
                    <div style={{fontWeight:700}}>{r ? r.name : p.recipeId}</div>
                    <div className="small">Qtd planejada: {p.qty}</div>
                    <div className="small">Você pode craftar (com recursos atuais): {craftsPossible[p.recipeId]||0}</div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end'}}>
                    <button className="btn" onClick={()=>removeFromPlan(p.recipeId)}>Remover</button>
                  </div>
                </div>
            )})}
          </div>
        </div>
        <div>
          <div className="card">
            <div style={{fontWeight:700,marginBottom:8}}>Materiais Necessários (Agregado)</div>
            {Object.keys(aggregated).length===0 && <div className="small">Nenhum material necessário.</div>}
            {Object.keys(aggregated).length>0 && (<table className="table"><thead><tr><th>ItemId</th><th>Qtd</th><th>Você tem</th></tr></thead><tbody>{Object.entries(aggregated).map(([id,qty])=>(<tr key={id}><td>{id}</td><td>{qty}</td><td>{owned[id]||0}</td></tr>))}</tbody></table>)}
          </div>
          <div className="card" style={{marginTop:12}}>
            <div style={{fontWeight:700,marginBottom:8}}>Materiais Pendentes (Após Dedução)</div>
            {Object.keys(neededAfterOwned).length===0 && <div className="small">Parabéns — você tem tudo que precisa!</div>}
            {Object.keys(neededAfterOwned).length>0 && (<table className="table"><thead><tr><th>ItemId</th><th>Faltam</th><th>Você tem</th><th>Editar</th></tr></thead><tbody>{Object.entries(neededAfterOwned).map(([id,meta])=>(<tr key={id}><td>{id}</td><td>{meta.qty}</td><td>{meta.have}</td><td><input type="number" defaultValue={meta.have} onBlur={(e)=>setOwnedQty(id, parseInt(e.target.value||'0',10))} style={{width:80,padding:6,borderRadius:6}}/></td></tr>))}</tbody></table>)}
          </div>
          <div className="card" style={{marginTop:12}}>
            <div style={{fontWeight:700,marginBottom:8}}>Import / Export</div>
            <div className="small">Você pode exportar as recipes atuais ou abrir o console do navegador para trocar o arquivo JSON.</div>
            <div style={{marginTop:8}}>
              <button className="btn" onClick={()=>{const blob = new Blob([JSON.stringify(recipes,null,2)],{type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'recipes_export.json'; a.click(); URL.revokeObjectURL(url)}}>Exportar recipes</button>
            </div>
          </div>
        </div>
      </div>
      <div className="footer">Tema: Lineage II — High Five. Upload de um JSON de recipes substitui a base atual.</div>
    </div>
  )
}
