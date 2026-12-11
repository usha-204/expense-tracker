import { useEffect, useMemo, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, CreditCard, Plus, Search, Pencil, Trash2, Settings, UserRound, X, LayoutDashboard, ReceiptText, Landmark, CalendarDays, Save } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import "./App.css";

const starter = [
  {id:1,title:"Monthly salary",category:"Salary",type:"income",amount:45000,date:"2026-12-01",account:"HDFC Bank"},
  {id:2,title:"Groceries",category:"Food",type:"expense",amount:2350,date:"2026-12-02",account:"HDFC Bank"},
  {id:3,title:"Electricity bill",category:"Bills",type:"expense",amount:1250,date:"2026-12-04",account:"SBI"},
  {id:4,title:"Freelance work",category:"Other income",type:"income",amount:6500,date:"2026-12-06",account:"SBI"},
  {id:5,title:"Transport",category:"Travel",type:"expense",amount:780,date:"2026-12-08",account:"Cash"}
];
const accountStarter = [{id:1,name:"HDFC Bank",type:"Savings",balance:32500},{id:2,name:"SBI",type:"Savings",balance:18700},{id:3,name:"Cash",type:"Cash",balance:4200}];
const palette = ["#6978df","#22a78b","#f0a34a","#e47788","#8b72c7","#55a6c8"];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const today = new Date().toISOString().slice(0,10);
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);

function Modal({title,onClose,children}) {
  return <div className="backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal"><header className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={19}/></button></header>{children}</section></div>;
}
function App() {
  const [transactions,setTransactions] = useState(()=>read("sw-transactions",starter));
  const [accounts,setAccounts] = useState(()=>read("sw-accounts",accountStarter));
  const [page,setPage] = useState("Dashboard");
  const [search,setSearch] = useState("");
  const [editing,setEditing] = useState(null);
  const [transactionOpen,setTransactionOpen] = useState(false);
  const [accountOpen,setAccountOpen] = useState(false);
  const [settingsOpen,setSettingsOpen] = useState(false);
  const [profileOpen,setProfileOpen] = useState(false);
  const [name,setName] = useState(()=>read("sw-name","Manasa"));
  const [workspace,setWorkspace] = useState(()=>read("sw-workspace","My workspace"));
  useEffect(()=>localStorage.setItem("sw-transactions",JSON.stringify(transactions)),[transactions]);
  useEffect(()=>localStorage.setItem("sw-accounts",JSON.stringify(accounts)),[accounts]);
  useEffect(()=>localStorage.setItem("sw-name",JSON.stringify(name)),[name]);
  useEffect(()=>localStorage.setItem("sw-workspace",JSON.stringify(workspace)),[workspace]);

  const income = transactions.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount),0);
  const expense = transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount),0);
  const chartData = useMemo(()=>Object.entries(transactions.filter(t=>t.type==="expense").reduce((o,t)=>({...o,[t.category]:(o[t.category]||0)+Number(t.amount)}),{})).map(([name,value])=>({name,value})),[transactions]);
  const rows = transactions.filter(t=>(t.title+" "+t.category+" "+t.account).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
  const add = () => {setEditing(null);setTransactionOpen(true);};
  const saveTransaction = data => {setTransactions(old=>editing?old.map(t=>t.id===editing.id?{...data,id:editing.id}:t):[{...data,id:Date.now()},...old]);setTransactionOpen(false);setEditing(null);};
  const remove = id => {if(confirm("Delete this transaction?"))setTransactions(old=>old.filter(t=>t.id!==id));};

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Wallet/></span>SpendWise</div>
      <p className="overline">WORKSPACE</p><div className="workspace">{workspace}</div>
      <nav>
        <button className={page==="Dashboard"?"nav active":"nav"} onClick={()=>setPage("Dashboard")}><LayoutDashboard/>Dashboard</button>
        <button className={page==="Transactions"?"nav active":"nav"} onClick={()=>setPage("Transactions")}><ReceiptText/>Transactions</button>
        <button className={page==="Accounts"?"nav active":"nav"} onClick={()=>setPage("Accounts")}><Landmark/>Bank accounts</button>
      </nav>
      <div className="side-bottom">
        <button className="nav" onClick={()=>setSettingsOpen(true)}><Settings/>Settings</button>
        <button className="profile-button" onClick={()=>setProfileOpen(true)}><span className="avatar">{name.charAt(0).toUpperCase()}</span><span><b>{name}</b><small>Personal account</small></span><UserRound className="profile-icon"/></button>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div><p className="overline">{page==="Dashboard"?"OVERVIEW":"MANAGE YOUR MONEY"}</p><h1>{page}</h1></div><div className="top-actions"><label className="search"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions"/></label><button className="primary" onClick={add}><Plus/>Add transaction</button></div></header>
      {page==="Dashboard"&&<>
        <section className="stats">
          <Stat title="Total balance" value={money(income-expense)} icon={<Wallet/>} color="violet" note="Income minus expenses"/>
          <Stat title="Total income" value={money(income)} icon={<TrendingUp/>} color="green" note="All recorded income"/>
          <Stat title="Total expenses" value={money(expense)} icon={<TrendingDown/>} color="orange" note="All recorded expenses"/>
          <Stat title="Bank accounts" value={accounts.length} icon={<CreditCard/>} color="blue" note="Accounts you manage"/>
        </section>
        <section className="two-col">
          <div className="panel"><div className="panel-title"><div><h2>Expense breakdown</h2><p>Where your money is going</p></div><span className="tag">By category</span></div>
            {chartData.length?<div className="chart"><ResponsiveContainer width="100%" height={270}><PieChart><Pie data={chartData} dataKey="value" nameKey="name" innerRadius={66} outerRadius={100} paddingAngle={4}>{chartData.map((d,i)=><Cell key={d.name} fill={palette[i%palette.length]}/>)}</Pie><Tooltip formatter={v=>money(v)}/><Legend verticalAlign="bottom"/></PieChart></ResponsiveContainer></div>:<Empty text="Add an expense to see your chart."/>}
          </div>
          <div className="panel"><div className="panel-title"><div><h2>Daily money usage</h2><p>Your latest expenses</p></div><CalendarDays/></div>
            {transactions.filter(t=>t.type==="expense").sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(t=><div className="daily" key={t.id}><span className="day">{Number(t.date.slice(8,10))}</span><span className="daily-name"><b>{t.title}</b><small>{t.date}</small></span><strong>{money(t.amount)}</strong></div>)}
          </div>
        </section>
        <TransactionTable rows={rows.slice(0,7)} onEdit={t=>{setEditing(t);setTransactionOpen(true);}} onDelete={remove}/>
      </>}
      {page==="Transactions"&&<TransactionTable rows={rows} onEdit={t=>{setEditing(t);setTransactionOpen(true);}} onDelete={remove}/>}
      {page==="Accounts"&&<section className="panel"><div className="panel-title"><div><h2>Your accounts</h2><p>Bank and cash accounts managed by you</p></div><button className="secondary" onClick={()=>setAccountOpen(true)}><Plus/>Add account</button></div><div className="accounts">{accounts.map(a=><div className="account-card" key={a.id}><span className="account-icon"><Landmark/></span><div><b>{a.name}</b><small>{a.type}</small></div><strong>{money(a.balance)}</strong></div>)}</div><p className="notice">Balances are entered manually. This app does not connect to banks or fetch live bank data.</p></section>}
    </main>

    {transactionOpen&&<TransactionModal initial={editing} accounts={accounts} onClose={()=>setTransactionOpen(false)} onSave={saveTransaction}/>}
    {accountOpen&&<AccountModal onClose={()=>setAccountOpen(false)} onSave={a=>{setAccounts(old=>[...old,{...a,id:Date.now()}]);setAccountOpen(false);}}/>}
    {settingsOpen&&<Modal title="Settings" onClose={()=>setSettingsOpen(false)}><form className="form" onSubmit={e=>{e.preventDefault();setSettingsOpen(false);}}><label>Workspace name<input value={workspace} onChange={e=>setWorkspace(e.target.value)}/></label><label>Display name<input value={name} onChange={e=>setName(e.target.value)}/></label><p className="hint">Your settings are saved automatically in this browser.</p><button className="primary full"><Save/>Save settings</button></form></Modal>}
    {profileOpen&&<Modal title="Profile" onClose={()=>setProfileOpen(false)}><div className="profile-summary"><span className="avatar big">{name.charAt(0).toUpperCase()}</span><h3>{name}</h3><p>Personal account</p></div><div className="profile-info"><span>Workspace</span><b>{workspace}</b><span>Account type</span><b>Personal</b></div><button className="secondary full" onClick={()=>{setProfileOpen(false);setSettingsOpen(true);}}><Settings/>Edit profile in Settings</button></Modal>}
  </div>;
}
function Stat({title,value,icon,color,note}){return <div className="stat"><div className="stat-top"><span>{title}</span><i className={color}>{icon}</i></div><strong>{value}</strong><small>{note}</small></div>;}
function Empty({text}){return <div className="empty">{text}</div>;}
function TransactionTable({rows,onEdit,onDelete}){return <section className="panel table-panel"><div className="panel-title"><div><h2>Recent transactions</h2><p>Income and expenses</p></div></div><div className="table-wrap"><table><thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th>ACCOUNT</th><th>AMOUNT</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(t=><tr key={t.id}><td><b>{t.title}</b></td><td><span className="tag">{t.category}</span></td><td>{t.date}</td><td>{t.account}</td><td className={t.type==="income"?"positive":"negative"}>{t.type==="income"?"+":"−"}{money(t.amount)}</td><td><div className="actions"><button className="icon-btn" onClick={()=>onEdit(t)} title="Edit"><Pencil/></button><button className="icon-btn delete" onClick={()=>onDelete(t.id)} title="Delete"><Trash2/></button></div></td></tr>)}{!rows.length&&<tr><td colSpan="6"><Empty text="No transactions found. Add a transaction to get started."/></td></tr>}</tbody></table></div></section>;}
function TransactionModal({initial,accounts,onClose,onSave}){
  const [f,setF]=useState(initial||{title:"",category:"Food",type:"expense",amount:"",date:today,account:accounts[0]?.name||"Cash"});
  const change=(k,v)=>setF(old=>({...old,[k]:v}));
  return <Modal title={initial?"Edit transaction":"Add transaction"} onClose={onClose}><form className="form" onSubmit={e=>{e.preventDefault();if(f.title.trim()&&Number(f.amount)>0)onSave({...f,amount:Number(f.amount)});}}>
    <div className="type-toggle"><button type="button" className={f.type==="expense"?"chosen":" "} onClick={()=>{change("type","expense");change("category","Food");}}>Expense</button><button type="button" className={f.type==="income"?"chosen income-choice":" "} onClick={()=>{change("type","income");change("category","Salary");}}>Income</button></div>
    <label>Description<input required value={f.title} onChange={e=>change("title",e.target.value)} placeholder="e.g. Grocery shopping"/></label>
    <div className="form-grid"><label>Amount (₹)<input required type="number" min="1" value={f.amount} onChange={e=>change("amount",e.target.value)} placeholder="0"/></label><label>Date<input required type="date" value={f.date} onChange={e=>change("date",e.target.value)}/></label></div>
    <div className="form-grid"><label>Category<select value={f.category} onChange={e=>change("category",e.target.value)}>{(f.type==="expense"?["Food","Bills","Travel","Shopping","Health","Education","Other"]:["Salary","Business","Gift","Other income"]).map(x=><option key={x}>{x}</option>)}</select></label><label>Account<select value={f.account} onChange={e=>change("account",e.target.value)}>{accounts.map(a=><option key={a.id}>{a.name}</option>)}{!accounts.length&&<option>Cash</option>}</select></label></div>
    <button className="primary full"><Save/> {initial?"Update transaction":"Save transaction"}</button>
  </form></Modal>;
}
function AccountModal({onClose,onSave}){const [name,setName]=useState("");const [type,setType]=useState("Savings");const [balance,setBalance]=useState("");return <Modal title="Add bank account" onClose={onClose}><form className="form" onSubmit={e=>{e.preventDefault();if(name.trim())onSave({name:name.trim(),type,balance:Number(balance)||0});}}><label>Account name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. ICICI Bank"/></label><label>Account type<select value={type} onChange={e=>setType(e.target.value)}><option>Savings</option><option>Current</option><option>Cash</option><option>Other</option></select></label><label>Current balance (₹)<input type="number" min="0" value={balance} onChange={e=>setBalance(e.target.value)} placeholder="0"/></label><button className="primary full"><Plus/>Add account</button></form></Modal>;}
export default App;
