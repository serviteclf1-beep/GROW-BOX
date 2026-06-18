import React, { useEffect, useState } from 'react'

const initialRule = { name: '', metric: 'soil1', operator: '<', value: '', action: '{"relay":"r1","state":"ON"}' };
const initialSchedule = { name: '', cron: '0 8 * * *', action: '{"relay":"r1","state":"ON"}' };
const initialAlert = { name: '', metric: 'tIn', operator: '>', value: '' };

export default function App() {
  const [sensors, setSensors] = useState({});
  const [actuators, setActuators] = useState({});
  const [rules, setRules] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [ruleForm, setRuleForm] = useState(initialRule);
  const [scheduleForm, setScheduleForm] = useState(initialSchedule);
  const [alertForm, setAlertForm] = useState(initialAlert);
  const [message, setMessage] = useState('');
  const grafanaUrl = import.meta.env.VITE_GRAFANA_URL || 'http://192.168.2.143:3030';
  useEffect(() => {
    loadAll();
    const interval = setInterval(() => {
      loadSensors();
      loadActuators();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  function loadSensors() {
    fetch('/api/sensors/latest')
      .then((res) => res.json())
      .then(setSensors)
      .catch(() => setMessage('Error cargando sensores'));
  }

  function loadActuators() {
    fetch('/api/actuators/state')
      .then((res) => res.json())
      .then(setActuators)
      .catch(() => setMessage('Error cargando actuadores'));
  }

  function loadRules() {
    fetch('/api/rules').then((res) => res.json()).then(setRules).catch(() => setMessage('Error cargando reglas'));
  }

  function loadSchedules() {
    fetch('/api/schedules').then((res) => res.json()).then(setSchedules).catch(() => setMessage('Error cargando horarios'));
  }

  function loadAlerts() {
    fetch('/api/alerts').then((res) => res.json()).then(setAlerts).catch(() => setMessage('Error cargando alertas'));
  }

  function loadAll() {
    loadSensors();
    loadActuators();
    loadRules();
    loadSchedules();
    loadAlerts();
  }

  function setRelay(relay, state) {
    fetch('/api/actuators/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ relay, state }),
    })
      .then(() => {
        setActuators((prev) => ({ ...prev, [relay]: state }));
        setMessage(`Comando enviado: ${relay} ${state}`);
      })
      .catch(() => setMessage('Error enviando comando'));
  }

  async function postJson(path, body, successCallback) {
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('error');
      setMessage('Guardado correctamente');
      successCallback();
    } catch (e) {
      setMessage('Error guardando datos');
    }
  }

  function deleteItem(path, refreshFn) {
    fetch(path, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) throw new Error('error');
        refreshFn();
      })
      .catch(() => setMessage('Error eliminando elemento'));
  }

  function handleRuleSubmit(e) {
    e.preventDefault();
    postJson('/api/rules', ruleForm, () => {
      setRuleForm(initialRule);
      loadRules();
    });
  }

  function handleScheduleSubmit(e) {
    e.preventDefault();
    postJson('/api/schedules', scheduleForm, () => {
      setScheduleForm(initialSchedule);
      loadSchedules();
    });
  }

  function handleAlertSubmit(e) {
    e.preventDefault();
    postJson('/api/alerts', alertForm, () => {
      setAlertForm(initialAlert);
      loadAlerts();
    });
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 20, fontFamily: 'Inter, Arial, sans-serif' }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>GrowBox Dashboard</h1>
        <p style={{ color: '#555' }}>Monitoreo, control y automatización para cultivo indoor.</p>
      </header>

      {message && (
        <div style={{ background: '#eef', padding: 12, marginBottom: 16, borderRadius: 8 }}>{message}</div>
      )}

      <section style={{ display: 'grid', gap: 20, gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ padding: 16, background: '#fff', borderRadius: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <h2>Sensores</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {Object.entries(sensors).map(([key, value]) => (
                <tr key={key}>
                  <td style={{ padding: 8, fontWeight: 600 }}>{key}</td>
                  <td style={{ padding: 8 }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: 16, background: '#fff', borderRadius: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <h2>Actuadores</h2>
          {['r1', 'r2', 'r3', 'r4'].map((relay) => (
            <div key={relay} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span>
                <strong>{relay}</strong>: {actuators[relay] || 'OFF'}
              </span>
              <span>
                <button onClick={() => setRelay(relay, 'ON')} style={{ marginRight: 8 }}>ON</button>
                <button onClick={() => setRelay(relay, 'OFF')}>OFF</button>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: 'grid', gap: 20, gridTemplateColumns: '1fr 1fr', marginTop: 24 }}>
        <div style={{ padding: 16, background: '#fff', borderRadius: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <h2>Reglas automáticas</h2>
          <form onSubmit={handleRuleSubmit} style={{ display: 'grid', gap: 10 }}>
            <input value={ruleForm.name} onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })} placeholder="Nombre" required />
            <select value={ruleForm.metric} onChange={(e) => setRuleForm({ ...ruleForm, metric: e.target.value })}>
              <option value="tIn">tIn</option>
              <option value="hIn">hIn</option>
              <option value="tExt">tExt</option>
              <option value="hExt">hExt</option>
              <option value="tWater">tWater</option>
              <option value="soil1">soil1</option>
              <option value="soil2">soil2</option>
              <option value="LtR">LtR</option>
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <select value={ruleForm.operator} onChange={(e) => setRuleForm({ ...ruleForm, operator: e.target.value })}>
                <option value="<">{'<'}</option>
                <option value=">">{'>'}</option>
                <option value="<=">{'<='}</option>
                <option value=">=">{'>='}</option>
                <option value="==">{'=='}</option>
              </select>
              <input value={ruleForm.value} onChange={(e) => setRuleForm({ ...ruleForm, value: e.target.value })} placeholder="Valor" required />
            </div>
            <textarea value={ruleForm.action} onChange={(e) => setRuleForm({ ...ruleForm, action: e.target.value })} rows={3} placeholder='Acción JSON: {"relay":"r1","state":"ON"}' required />
            <button type="submit">Guardar regla</button>
          </form>

          <div style={{ marginTop: 16 }}>
            <h3>Reglas existentes</h3>
            {rules.length === 0 ? <p>No hay reglas</p> : null}
            <ul>
              {rules.map((rule) => (
                <li key={rule.id} style={{ marginBottom: 8 }}>
                  <strong>{rule.name}</strong> — {rule.metric} {rule.operator} {rule.value} → <code>{rule.action}</code>
                  <button onClick={() => deleteItem(`/api/rules/${rule.id}`, loadRules)} style={{ marginLeft: 12 }}>Eliminar</button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ padding: 16, background: '#fff', borderRadius: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <h2>Schedules y alertas</h2>

          <div style={{ marginBottom: 20 }}>
            <h3>Horario de riego / ventilación</h3>
            <form onSubmit={handleScheduleSubmit} style={{ display: 'grid', gap: 10 }}>
              <input value={scheduleForm.name} onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })} placeholder="Nombre" required />
              <input value={scheduleForm.cron} onChange={(e) => setScheduleForm({ ...scheduleForm, cron: e.target.value })} placeholder="Cron (ej. 0 8 * * *)" required />
              <textarea value={scheduleForm.action} onChange={(e) => setScheduleForm({ ...scheduleForm, action: e.target.value })} rows={3} placeholder='Acción JSON: {"relay":"r1","state":"ON"}' required />
              <button type="submit">Guardar schedule</button>
            </form>
            <div style={{ marginTop: 16 }}>
              <h4>Schedules</h4>
              <ul>
                {schedules.map((scheduleItem) => (
                  <li key={scheduleItem.id} style={{ marginBottom: 8 }}>
                    <strong>{scheduleItem.name}</strong> — {scheduleItem.cron} → <code>{scheduleItem.action}</code>
                    <button onClick={() => deleteItem(`/api/schedules/${scheduleItem.id}`, loadSchedules)} style={{ marginLeft: 12 }}>Eliminar</button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h3>Alertas</h3>
            <form onSubmit={handleAlertSubmit} style={{ display: 'grid', gap: 10 }}>
              <input value={alertForm.name} onChange={(e) => setAlertForm({ ...alertForm, name: e.target.value })} placeholder="Nombre" required />
              <select value={alertForm.metric} onChange={(e) => setAlertForm({ ...alertForm, metric: e.target.value })}>
                <option value="tIn">tIn</option>
                <option value="hIn">hIn</option>
                <option value="tExt">tExt</option>
                <option value="hExt">hExt</option>
                <option value="tWater">tWater</option>
                <option value="soil1">soil1</option>
                <option value="soil2">soil2</option>
                <option value="LtR">LtR</option>
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <select value={alertForm.operator} onChange={(e) => setAlertForm({ ...alertForm, operator: e.target.value })}>
                  <option value="<">{'<'}</option>
                  <option value=">">{'>'}</option>
                  <option value="<=">{'<='}</option>
                  <option value=">=">{'>='}</option>
                  <option value="==">{'=='}</option>
                </select>
                <input value={alertForm.value} onChange={(e) => setAlertForm({ ...alertForm, value: e.target.value })} placeholder="Valor" required />
              </div>
              <button type="submit">Crear alerta</button>
            </form>
            <div style={{ marginTop: 16 }}>
              <h4>Alertas activas</h4>
              <ul>
                {alerts.map((alert) => (
                  <li key={alert.id} style={{ marginBottom: 8 }}>
                    <strong>{alert.name}</strong> — {alert.metric} {alert.operator} {alert.value}
                    <button onClick={() => deleteItem(`/api/alerts/${alert.id}`, loadAlerts)} style={{ marginLeft: 12 }}>Eliminar</button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 24, padding: 16, background: '#fff', borderRadius: 12, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
        <h2>Grafana</h2>
      
<p>
  Abre Grafana en{" "}
  <a href={grafanaUrl} target="_blank" rel="noreferrer">
    {grafanaUrl}
  </a>
</p>

<p>
  Ejemplo de consulta histórica: <code>/api/sensors/history?metric=tIn&from=-1h</code></p>
      </section>
    </div>
  )
}
