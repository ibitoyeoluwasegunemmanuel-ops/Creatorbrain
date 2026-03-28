'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * CreatorBrain — Admin OS
 * Dashboard UI converted from admin-dashboard.html
 */
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('ov'); // ov, an, us, st, cn, py, ap, pm, em, ss
  const [showModals, setShowModals] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [content, setContent] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [staffForm, setStaffForm] = useState({ name: '', email: '', role: 'support', tempPassword: '', department: '' });

  const T: Record<string, string> = {
    ov: 'Admin Dashboard',
    us: 'User Management',
    st: 'Staff & Roles',
    cn: 'Content Management',
    py: 'Payments',
    an: 'Analytics',
    ap: 'API Management',
    pm: 'Roles & Permissions',
    em: 'Email System',
    ss: 'System Settings'
  };

  useEffect(() => {
    // Fetch stats
    setLoading(true);
    fetch('/api/admin/analytics')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === 'us') {
      fetch('/api/admin/users').then(r => r.json()).then(d => setUsers(d.users || []));
    }
    if (activeTab === 'st') {
      fetch('/api/admin/staff').then(r => r.json()).then(d => setStaff(d.staff || []));
    }
    if (activeTab === 'cn') {
      fetch('/api/admin/content').then(r => r.json()).then(d => setContent(d.content || []));
    }
    if (activeTab === 'py') {
      fetch('/api/admin/payments').then(r => r.json()).then(d => setPayments(d.payments || []));
    }
  }, [activeTab]);

  const toggleModal = (id: string, state: boolean) => {
    setShowModals(prev => ({ ...prev, [id]: state }));
  };

  const nav = (id: string) => setActiveTab(id);

  const handleCreateStaff = async () => {
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      body: JSON.stringify(staffForm),
    });
    const data = await res.json();
    if (data.success) {
      alert('Staff created successfully!');
      toggleModal('m-staff', false);
      fetch('/api/admin/staff').then(r => r.json()).then(d => setStaff(d.staff || []));
    } else {
      alert(data.error || 'Failed to create staff');
    }
  };

  return (
    <div className="admin-os">
      <style>{`
        :root{--b0:#04040c;--b1:#07071a;--b2:#0b0b1f;--b3:#10102a;--b4:#161635;--b5:#1c1c40;--l1:rgba(255,255,255,.05);--l2:rgba(255,255,255,.09);--l3:rgba(255,255,255,.16);--t1:#f0f0ff;--t2:#9090c0;--t3:#484878;--p:#6c3ce1;--p2:#8b5cf6;--p3:#a78bfa;--p4:#4c1d95;--cy:#00c8f0;--gr:#00d68f;--am:#f5a623;--rd:#f04060;--pk:#e040a0;--or:#ff7020;--gp:rgba(108,60,225,.18);font-family:'DM Sans',system-ui,sans-serif;font-size:14px}
        .admin-os *{box-sizing:border-box;margin:0;padding:0}
        .admin-os{background:var(--b0);color:var(--t1);height:100vh;overflow:hidden}
        .shell{display:flex;height:100vh;overflow:hidden}
        
        .sb{width:232px;min-width:232px;background:var(--b1);border-right:1px solid var(--l1);display:flex;flex-direction:column;height:100vh;flex-shrink:0;overflow:hidden}
        .sb-logo{padding:16px 14px 12px;border-bottom:1px solid var(--l1);display:flex;align-items:center;gap:10px}
        .lm{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#6c3ce1,#00c8f0);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
        .ln{font-family:'Syne',sans-serif;font-weight:800;font-size:13px}
        .la{font-size:9px;color:var(--rd);font-weight:700;background:rgba(240,64,96,.12);border:1px solid rgba(240,64,96,.28);border-radius:99px;padding:2px 8px;margin-top:2px;display:inline-block;letter-spacing:.5px}
        .sb-body{flex:1;overflow-y:auto;padding:8px}
        .ss{font-size:9px;font-weight:700;color:var(--t3);letter-spacing:1px;text-transform:uppercase;padding:10px 8px 3px}
        .ni{display:flex;align-items:center;gap:9px;width:100%;padding:8px 10px;border-radius:9px;border:none;background:transparent;color:var(--t2);cursor:pointer;font-size:12px;font-weight:500;transition:all .12s;text-align:left;font-family:inherit;position:relative;margin-bottom:1px}
        .ni:hover{background:var(--b3);color:var(--t1)}
        .ni.on{background:var(--gp);color:var(--p3);font-weight:600}
        .ni.on::before{content:'';position:absolute;left:0;top:20%;height:60%;width:3px;background:linear-gradient(180deg,var(--p),var(--cy));border-radius:0 3px 3px 0}
        .ni-ic{font-size:15px;width:19px;text-align:center;flex-shrink:0}
        .sb-ft{padding:8px;border-top:1px solid var(--l1)}
        .urow{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:var(--b2);border:1px solid var(--l1)}
        .uav{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--p),var(--cy));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
        
        .main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden}
        .topbar{height:52px;background:var(--b1);border-bottom:1px solid var(--l1);display:flex;align-items:center;padding:0 22px;gap:12px;flex-shrink:0}
        .tbt{font-family:'Syne',sans-serif;font-weight:700;font-size:14px;flex:1}
        .tpl{display:flex;align-items:center;gap:5px;background:var(--b2);border:1px solid var(--l2);border-radius:99px;padding:4px 11px;font-size:11px;color:var(--t2)}
        .tpl strong{color:var(--t1)}
        .dot{width:6px;height:6px;border-radius:50%;background:var(--gr);flex-shrink:0}
        
        .scrl{flex:1;overflow-y:auto;padding:22px 26px}
        .inner{max-width:1080px;margin:0 auto}
        .sg5{display:grid;grid-template-columns:repeat(5,1fr);gap:11px;margin-bottom:18px}
        .sc{background:var(--b2);border:1px solid var(--l1);border-radius:12px;padding:16px;position:relative;overflow:hidden}
        .sc-lb{font-size:9px;color:var(--t3);font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:7px}
        .sc-vl{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;margin-bottom:3px;line-height:1}
        .sc-ch{font-size:10px;font-weight:600}.up{color:var(--gr)}.dn{color:var(--rd)}
        
        .tw{background:var(--b2);border:1px solid var(--l1);border-radius:12px;overflow:hidden;margin-bottom:16px}
        .th{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--l1)}
        .tt{font-family:'Syne',sans-serif;font-size:13px;font-weight:700}
        table{width:100%;border-collapse:collapse}
        th{font-size:9px;font-weight:700;color:var(--t3);text-transform:uppercase;letter-spacing:.5px;padding:9px 18px;text-align:left;border-bottom:1px solid var(--l1)}
        td{padding:11px 18px;border-bottom:1px solid var(--l1);font-size:12px;color:var(--t2);vertical-align:middle}
        .bd{display:inline-flex;align-items:center;font-size:9px;padding:2px 8px;border-radius:99px;font-weight:700;gap:3px}
        .bg{background:rgba(0,214,143,.1);color:var(--gr)}.bp{background:var(--gp);color:var(--p3)}.ba{background:rgba(245,166,35,.1);color:var(--am)}.br{background:rgba(240,64,96,.1);color:var(--rd)}.bc{background:rgba(0,200,240,.1);color:var(--cy)}.bk{background:rgba(255,255,255,.06);color:var(--t2)}
        
        .btn{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:8px;border:none;cursor:pointer;font-size:12px;font-weight:600;transition:all .15s;font-family:inherit}
        .bp2{background:linear-gradient(90deg,var(--p4),var(--p));color:#fff}
        .bg2{background:transparent;border:1px solid var(--l2);color:var(--t2)}
        .bsm{padding:4px 9px;font-size:10px;border-radius:6px}
        
        .ov{position:fixed;inset:0;background:rgba(4,4,12,.88);backdrop-filter:blur(5px);z-index:100;display:none;align-items:center;justify-content:center}
        .ov.show{display:flex}
        .md{background:var(--b2);border:1px solid var(--l2);border-radius:16px;padding:26px;width:500px;max-width:92vw}
        .mt{font-family:'Syne',sans-serif;font-size:16px;font-weight:800;margin-bottom:3px}
        .fi{width:100%;background:var(--b3);border:1px solid var(--l2);border-radius:8px;padding:9px 12px;color:var(--t1);font-size:12px;outline:none;margin-top:5px}
        .fr{margin-bottom:12px}
        .fg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .mf{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid var(--l1)}
        .fi-sel{cursor:pointer}
      `}</style>

      {/* MODALS */}
      <div className={`ov ${showModals['m-staff'] ? 'show' : ''}`}>
        <div className="md">
          <div className="mt">➕ Create Staff Account</div>
          <div className="ms" style={{fontSize:11, color:'var(--t3)', marginBottom:16}}>Staff will receive login credentials via email automatically.</div>
          <div className="fg">
            <div className="fr"><label className="sl">Full Name</label><input className="fi" value={staffForm.name} onChange={e => setStaffForm(p => ({...p, name: e.target.value}))} placeholder="e.g. Amara Johnson"/></div>
            <div className="fr"><label className="sl">Email Address</label><input className="fi" value={staffForm.email} onChange={e => setStaffForm(p => ({...p, email: e.target.value}))} type="email" placeholder="amara@creatorbrain.ai"/></div>
          </div>
          <div className="fg" style={{marginTop:10}}>
            <div className="fr">
              <label className="sl">Role</label>
              <select className="fi fi-sel" value={staffForm.role} onChange={e => setStaffForm(p => ({...p, role: e.target.value}))}>
                <option value="admin">🛡 Admin</option>
                <option value="editor">✏️ Editor</option>
                <option value="support">🎧 Support Staff</option>
              </select>
            </div>
            <div className="fr"><label className="sl">Temp Password</label><input className="fi" value={staffForm.tempPassword} onChange={e => setStaffForm(p => ({...p, tempPassword: e.target.value}))} placeholder="min 8 chars"/></div>
          </div>
          <div className="fr" style={{marginTop:10}}><label className="sl">Department</label><input className="fi" value={staffForm.department} onChange={e => setStaffForm(p => ({...p, department: e.target.value}))} placeholder="e.g. Content Ops"/></div>
          <div className="mf">
            <button className="btn bg2" onClick={() => toggleModal('m-staff', false)}>Cancel</button>
            <button className="btn bp2" onClick={handleCreateStaff}>Create Staff</button>
          </div>
        </div>
      </div>

      <div className="shell">
        <aside className="sb">
          <div className="sb-logo">
            <div className="lm">🧠</div>
            <div><div className="ln">CreatorBrain</div><div className="la">⚡ ADMIN OS</div></div>
          </div>
          <div className="sb-body">
            <div className="ss">Overview</div>
            <button className={`ni ${activeTab === 'ov' ? 'on' : ''}`} onClick={() => nav('ov')}><span className="ni-ic">📊</span>Dashboard</button>
            <button className={`ni ${activeTab === 'an' ? 'on' : ''}`} onClick={() => nav('an')}><span className="ni-ic">📈</span>Analytics</button>

            <div className="ss" style={{ marginTop: '4px' }}>Management</div>
            <button className={`ni ${activeTab === 'us' ? 'on' : ''}`} onClick={() => nav('us')}><span className="ni-ic">👥</span>Users</button>
            <button className={`ni ${activeTab === 'st' ? 'on' : ''}`} onClick={() => nav('st')}><span className="ni-ic">👔</span>Staff & Roles</button>
            <button className={`ni ${activeTab === 'cn' ? 'on' : ''}`} onClick={() => nav('cn')}><span className="ni-ic">🎬</span>Content</button>
            <button className={`ni ${activeTab === 'py' ? 'on' : ''}`} onClick={() => nav('py')}><span className="ni-ic">💳</span>Payments</button>

            <div className="ss" style={{ marginTop: '4px' }}>System</div>
            <button className={`ni ${activeTab === 'ap' ? 'on' : ''}`} onClick={() => nav('ap')}><span className="ni-ic">🔌</span>API Management</button>
            <button className={`ni ${activeTab === 'ss' ? 'on' : ''}`} onClick={() => nav('ss')}><span className="ni-ic">⚙️</span>Settings</button>
          </div>
          <div className="sb-ft">
             <div className="urow">
              <div className="uav">S</div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600 }}>Super Admin</div>
                <div style={{ fontSize: '9px', color: 'var(--rd)', fontWeight: 700 }}>⚡ FULL ACCESS</div>
              </div>
            </div>
          </div>
        </aside>

        <div className="main">
          <div className="topbar">
            <div className="dot" style={{ opacity: loading ? 0.3 : 1 }}></div>
            <div className="tbt">{T[activeTab]}</div>
            <div className="tpl">🕐 <strong>{new Date().toLocaleDateString()}</strong></div>
            {stats && <div className="tpl">Users: <strong>{stats.totalUsers}</strong></div>}
          </div>

          <main className="scrl">
            <div className="inner">
              {activeTab === 'ov' && (
                <>
                  <div className="pgh">
                    <div>
                      <h1 className="pgt">📊 Admin Dashboard</h1>
                      <div className="pgs">Platform overview — {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <button className="btn bg2 bsm">📥 Export Report</button>
                      <button className="btn bp2 bsm" onClick={() => toggleModal('m-staff', true)}>+ Add Staff</button>
                    </div>
                  </div>

                  <div className="sg5">
                    <div className="sc">
                      <div className="sc-lb">Total Users</div>
                      <div className="sc-vl" style={{ color: 'var(--cy)' }}>{stats?.totalUsers || '0'}</div>
                      <div className="sc-ch up">↑ +12 this week</div>
                    </div>
                    <div className="sc">
                      <div className="sc-lb">DAU (Active)</div>
                      <div className="sc-vl" style={{ color: 'var(--p3)' }}>{stats?.dau || '0'}</div>
                      <div className="sc-ch up">↑ 8% vs avg</div>
                    </div>
                    <div className="sc">
                      <div className="sc-lb">Revenue Today</div>
                      <div className="sc-vl" style={{ color: 'var(--gr)' }}>${stats?.revenueToday || '0'}</div>
                      <div className="sc-ch up">↑ +$45 today</div>
                    </div>
                    <div className="sc">
                      <div className="sc-lb">Total Content</div>
                      <div className="sc-vl" style={{ color: 'var(--am)' }}>{stats?.totalContent || '0'}</div>
                      <div className="sc-ch up">↑ Viral trend</div>
                    </div>
                    <div className="sc">
                      <div className="sc-lb">API Cost</div>
                      <div className="sc-vl" style={{ color: 'var(--rd)' }}>$12.40</div>
                      <div className="sc-ch dn">↑ 18% below budget</div>
                    </div>
                  </div>

                  <div className="tc" style={{marginTop:20, display:'grid', gridTemplateColumns:'1fr 1fr', gap:20}}>
                    <div className="tw">
                      <div className="th">
                        <div className="tt">Subscription Breakdown</div>
                      </div>
                      <div style={{ padding: '15px' }}>
                         <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10}}>
                            <div className="sm" style={{background:'var(--b3)', padding:10, borderRadius:8, textAlign:'center'}}><div className="sv" style={{color:'var(--p3)', fontSize:18, fontWeight:800}}>{stats?.distribution?.free || '0'}</div><div className="sl" style={{fontSize:9, color:'var(--t3)'}}>Free Users</div></div>
                            <div className="sm" style={{background:'var(--b3)', padding:10, borderRadius:8, textAlign:'center'}}><div className="sv" style={{color:'var(--cy)', fontSize:18, fontWeight:800}}>{stats?.distribution?.pro || '0'}</div><div className="sl" style={{fontSize:9, color:'var(--t3)'}}>Pro Users</div></div>
                            <div className="sm" style={{background:'var(--b3)', padding:10, borderRadius:8, textAlign:'center'}}><div className="sv" style={{color:'var(--gr)', fontSize:18, fontWeight:800}}>{stats?.distribution?.premium || '0'}</div><div className="sl" style={{fontSize:9, color:'var(--t3)'}}>Premium</div></div>
                         </div>
                      </div>
                    </div>
                    <div className="tw">
                      <div className="th">
                        <div className="tt">Live Activity Feed</div>
                        <span className="bd bg">Live</span>
                      </div>
                      <div style={{ padding: '15px', color: 'var(--t2)', fontSize: '11px', maxHeight: '180px', overflowY: 'auto' }}>
                        {stats?.feed?.map((a: any) => (
                          <div key={a.id} style={{ marginBottom: '8px', display: 'flex', gap: 6 }}>
                            <span>{a.action.includes('video') ? '🎬' : a.action.includes('image') ? '🖼️' : a.action.includes('staff') ? '🛡️' : '💳'}</span>
                            <span>
                              <strong style={{color:'var(--t1)'}}>{a.profiles?.full_name || 'System'}</strong> {a.action.replace('_', ' ')}: {a.details?.title || a.details?.type || ''}
                            </span>
                          </div>
                        ))}
                        {(!stats?.feed || stats.feed.length === 0) && <div style={{opacity:0.5}}>No recent activity</div>}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'us' && (
                <div className="tw">
                  <div className="th">
                    <div className="tt">Platform Users</div>
                    <input className="fi" style={{width:200, marginTop:0}} placeholder="Search email..."/>
                  </div>
                  <div style={{overflowX:'auto'}}>
                    <table>
                      <thead>
                        <tr><th>Name</th><th>Email</th><th>Plan</th><th>Status</th><th>Coins</th><th>Joined</th><th>Actions</th></tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id}>
                            <td>{u.full_name}</td>
                            <td>{u.email}</td>
                            <td><span className={`bd ${u.plan === 'free' ? 'bk' : 'bc'}`}>{u.plan}</span></td>
                            <td><span className={`bd ${u.status === 'active' ? 'bg' : 'br'}`}>{u.status}</span></td>
                            <td>{u.coins}</td>
                            <td>{new Date(u.created_at).toLocaleDateString()}</td>
                            <td><button className="btn bg2 bsm">Edit</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'st' && (
                <div className="tw">
                   <div className="th">
                    <div className="tt">Staff & Team</div>
                    <button className="btn bp2 bsm" onClick={() => toggleModal('m-staff', true)}>+ Create Staff</button>
                  </div>
                  <div style={{overflowX:'auto'}}>
                    <table>
                      <thead>
                        <tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th>Joined</th></tr>
                      </thead>
                      <tbody>
                        {staff.map(u => (
                          <tr key={u.id}>
                            <td>{u.full_name}</td>
                            <td>{u.email}</td>
                            <td><span className="bd bp">{u.role}</span></td>
                            <td>{u.department}</td>
                            <td><span className="bd bg">Active</span></td>
                            <td>{new Date(u.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'cn' && (
                <div className="tw">
                   <div className="th">
                    <div className="tt">Content Library</div>
                    <div className="bd bg">Real-time sync</div>
                  </div>
                  <div style={{overflowX:'auto'}}>
                    <table>
                      <thead>
                        <tr><th>Title</th><th>Type</th><th>Creator</th><th>Status</th><th>Created</th><th>Actions</th></tr>
                      </thead>
                      <tbody>
                        {content.map(c => (
                          <tr key={c.id}>
                            <td>{c.title || 'Untitled'}</td>
                            <td><span className="bd bk">{c.type || 'video'}</span></td>
                            <td>{c.profiles?.full_name || 'System'}</td>
                            <td><span className="bd bg">Live</span></td>
                            <td>{new Date(c.created_at).toLocaleDateString()}</td>
                            <td><button className="btn bg2 bsm" onClick={async () => {
                              if (confirm('Are you sure you want to delete this content?')) {
                                await fetch('/api/admin/content', { method: 'DELETE', body: JSON.stringify({ id: c.id }) });
                                setContent(prev => prev.filter(x => x.id !== c.id));
                              }
                            }}>Delete</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'py' && (
                <div className="tw">
                   <div className="th">
                    <div className="tt">Transaction History</div>
                  </div>
                  <div style={{overflowX:'auto'}}>
                    <table>
                      <thead>
                        <tr><th>User</th><th>Amount</th><th>Gateway</th><th>Ref</th><th>Plan</th><th>Status</th><th>Date</th></tr>
                      </thead>
                      <tbody>
                        {payments.map(p => (
                          <tr key={p.id}>
                            <td>{p.profiles?.full_name || 'Anonymous'}</td>
                            <td><strong>{p.currency || 'NGN'} {p.amount_ngn || p.amount_usd}</strong></td>
                            <td><span className={`bd ${p.gateway === 'stripe' ? 'bc' : 'ba'}`}>{p.gateway}</span></td>
                            <td style={{fontSize:'10px', color:'var(--t3)'}}>{p.gateway_reference}</td>
                            <td><span className="bd bp">{p.plan}</span></td>
                            <td><span className="bd bg">{p.status}</span></td>
                            <td>{new Date(p.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
