import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../App';
import axios from 'axios';

// --- Styles for Reusability ---
const cardStyle = "bg-white p-6 rounded-xl shadow-sm border border-slate-200";
const labelStyle = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2";
const inputStyle = "w-full border border-slate-300 text-slate-700 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-slate-50 focus:bg-white";
const btnPrimary = "bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-700 transition shadow-md hover:shadow-lg";
const btnSecondary = "bg-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-emerald-700 transition shadow-md hover:shadow-lg";

const AdminPanel = ({ token }) => {
  const [salaryForm, setSalaryForm] = useState({ email: '', amount: '', month: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const submitSalary = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/salary-slip', salaryForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg({ text: 'Salary Slip Generated Successfully', type: 'success' });
      setSalaryForm({ email: '', amount: '', month: '' });
      setTimeout(() => setMsg({ text: '', type: '' }), 4000);
    } catch (err) {
      setMsg({ text: 'Failed to create slip. Verify email.', type: 'error' });
    }
  };

  return (
    <div className={`${cardStyle} mb-8 border-l-4 border-indigo-600`}>
      <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Admin Console</h3>
          <p className="text-sm text-slate-500">Generate monthly salary slips for employees</p>
        </div>
        <span className="text-2xl">⚡</span>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {msg.text}
        </div>
      )}
      
      <form onSubmit={submitSalary} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <div>
          <label className={labelStyle}>Employee Email</label>
          <input placeholder="e.g. employee@company.com" className={inputStyle} value={salaryForm.email} onChange={e=>setSalaryForm({...salaryForm, email: e.target.value})} required />
        </div>
        <div>
          <label className={labelStyle}>Amount ($)</label>
          <input placeholder="5000" type="number" className={inputStyle} value={salaryForm.amount} onChange={e=>setSalaryForm({...salaryForm, amount: e.target.value})} required />
        </div>
        <div>
          <label className={labelStyle}>Month</label>
          <input placeholder="Jan 2025" className={inputStyle} value={salaryForm.month} onChange={e=>setSalaryForm({...salaryForm, month: e.target.value})} required />
        </div>
        <div className="md:col-span-3 flex justify-end">
           <button className={btnPrimary}>Generate Salary Slip</button>
        </div>
      </form>
    </div>
  );
};

const EmployeePanel = ({ token }) => {
  const [salaries, setSalaries] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [expenseForm, setExpenseForm] = useState({ description: '', amount: '', date: '' });
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const s_res = await axios.get('http://localhost:8000/salary-slip', { headers: { Authorization: `Bearer ${token}` }});
      setSalaries(s_res.data);
      const e_res = await axios.get('http://localhost:8000/expense', { headers: { Authorization: `Bearer ${token}` }});
      setExpenses(e_res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  const submitExpense = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:8000/expense', expenseForm, { headers: { Authorization: `Bearer ${token}` }});
    setExpenseForm({ description: '', amount: '', date: '' });
    setMsg('Expense request submitted.');
    setTimeout(() => setMsg(''), 3000);
    fetchData();
  };

  return (
    <div className="space-y-8">
      {/* Expense Form Section */}
      <div className={`${cardStyle}`}>
        <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-800">New Expense Request</h3>
            <p className="text-sm text-slate-500">Submit business related expenses for reimbursement</p>
        </div>
        
        {msg && <div className="mb-4 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg text-sm">{msg}</div>}

        <form onSubmit={submitExpense} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-grow w-full">
            <label className={labelStyle}>Description</label>
            <input placeholder="Client Dinner, Travel, etc." className={inputStyle} value={expenseForm.description} onChange={e=>setExpenseForm({...expenseForm, description: e.target.value})} required />
          </div>
          <div className="w-full md:w-48">
             <label className={labelStyle}>Amount ($)</label>
            <input placeholder="0.00" type="number" className={inputStyle} value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm, amount: e.target.value})} required />
          </div>
          <div className="w-full md:w-48">
             <label className={labelStyle}>Date</label>
            <input type="date" className={inputStyle} value={expenseForm.date} onChange={e=>setExpenseForm({...expenseForm, date: e.target.value})} required />
          </div>
          <button className={`${btnSecondary} w-full md:w-auto`}>Submit</button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Salary Table */}
        <div className={`${cardStyle} overflow-hidden p-0`}>
          <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
             <h3 className="font-bold text-slate-700">💰 Salary History</h3>
             <span className="text-xs font-medium bg-white border border-slate-200 px-2 py-1 rounded text-slate-500">{salaries.length} Records</span>
          </div>
          <div className="overflow-x-auto">
            {salaries.length === 0 ? <div className="p-8 text-center text-slate-400">No salary slips found.</div> : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-500 font-semibold uppercase tracking-wide text-xs">
                    <tr><th className="p-4">Month</th><th className="p-4">Amount</th><th className="p-4 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {salaries.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-medium text-slate-700">{s.month}</td>
                        <td className="p-4 text-emerald-600 font-bold text-base">${s.amount}</td>
                        <td className="p-4 text-right"><button className="text-indigo-600 hover:text-indigo-800 text-xs font-bold">Download PDF</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        
        {/* Expense Table */}
        <div className={`${cardStyle} overflow-hidden p-0`}>
           <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
             <h3 className="font-bold text-slate-700">🧾 Expense History</h3>
             <span className="text-xs font-medium bg-white border border-slate-200 px-2 py-1 rounded text-slate-500">{expenses.length} Records</span>
          </div>
          <div className="overflow-x-auto">
            {expenses.length === 0 ? <div className="p-8 text-center text-slate-400">No expenses found.</div> : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-500 font-semibold uppercase tracking-wide text-xs">
                    <tr><th className="p-4">Description</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenses.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 text-slate-700">{e.description}</td>
                        <td className="p-4 font-mono text-slate-600">${e.amount}</td>
                        <td className="p-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                {e.status}
                            </span>
                        </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { auth } = useContext(AuthContext);
  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Dashboard Overview</h2>
        <p className="text-slate-500 mt-1">Manage your payroll and expenses in one place.</p>
      </div>
      
      {auth.role === 'admin' && <AdminPanel token={auth.token} />}
      <EmployeePanel token={auth.token} />
    </div>
  );
}