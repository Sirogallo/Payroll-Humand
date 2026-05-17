/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, Wallet, FileText, CheckCircle, AlertCircle, 
  Download, RefreshCw, ChevronRight, ShieldCheck, LayoutDashboard,
  Search, Filter, MoreHorizontal, ArrowRight, UserPlus, History,
  FileDown, Landmark, Signature, Bell, Home, MessageSquare, LayoutGrid,
  Star, User, Clock, Network, Folder, ClipboardList, Smile, ShoppingBag,
  Calendar, Rocket, LogOut, Smartphone, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constantes y Tipos ---

const DEDUCCIONES_PERCENT = 0.17;
const CONTRIBUCIONES_PATRONALES_EST = 0.25;
const MAX_BRUTO_GANANCIAS = 3000000;

interface Employee {
  id: number;
  nombre: string;
  email: string;
  cuil: string;
  dni: string;
  cbu: string;
  bruto: number;
  tipo: string;
  diasVacaciones: number;
  hiringType: 'Fuera de convenio' | 'Dentro de convenio' | 'Proveedor de servicios';
  fechaIngreso: string;
  obraSocial: string;
  fechaCreacion: string;
  estado: 'Activo' | 'Inactivo' | 'Incompleto';
}

interface PayrollRun {
  id: number;
  name: string;
  periodStart: string;
  periodEnd: string;
  totalCost: number;
  status: 'En revisión' | 'Aprobada' | 'Finalizada' | 'Cancelada';
  paymentDate: string;
  type: 'Mensual' | 'Quincenal' | 'Especial';
  includedEmployeeIds: number[];
  noveltiesStart: string;
  noveltiesEnd: string;
  signedCount?: number;
}

const mockEmployees: Employee[] = [
  { id: 1, nombre: "Juan Pérez", email: "juan.perez@humand.co", cuil: "20-30444555-9", dni: "30444555", cbu: "0070123456789012345678", bruto: 850000, tipo: "Administración", diasVacaciones: 0, hiringType: 'Fuera de convenio', fechaIngreso: '2022-01-15', obraSocial: 'OSDE', fechaCreacion: '15/ENE/2022', estado: 'Activo' },
  { id: 2, nombre: "Mariela García", email: "mariela.garcia@humand.co", cuil: "27-32555666-2", dni: "32555666", cbu: "0170123456789012345678", bruto: 920000, tipo: "Ventas", diasVacaciones: 5, hiringType: 'Fuera de convenio', fechaIngreso: '2023-03-01', obraSocial: 'SWISS MEDICAL', fechaCreacion: '01/MAR/2023', estado: 'Activo' },
  { id: 3, nombre: "Carlos López", email: "carlos.lopez@humand.co", cuil: "20-28999111-4", dni: "28999111", cbu: "0720123456789012345678", bruto: 2800000, tipo: "Management", diasVacaciones: 0, hiringType: 'Fuera de convenio', fechaIngreso: '2015-11-10', obraSocial: 'OSDE', fechaCreacion: '10/NOV/2015', estado: 'Activo' },
  { id: 4, nombre: "Ana Torres", email: "ana.torres@humand.co", cuil: "23-35888999-3", dni: "35888999", cbu: "0000003100012345678901", bruto: 780000, tipo: "IT", diasVacaciones: 2, hiringType: 'Fuera de convenio', fechaIngreso: '2024-01-01', obraSocial: 'SWISS MEDICAL', fechaCreacion: '20/MAY/2024', estado: 'Activo' },
  { id: 5, nombre: "Roberto Gómez", email: "roberto.gomez@humand.co", cuil: "20-12345678-9", dni: "12345678", cbu: "1234567890123456789012", bruto: 650000, tipo: "Logística", diasVacaciones: 0, hiringType: 'Fuera de convenio', fechaIngreso: '2023-06-15', obraSocial: 'OSDE', fechaCreacion: '15/JUN/2023', estado: 'Activo' },
  { id: 6, nombre: "Sofia Rodriguez", email: "sofia.rodriguez@humand.co", cuil: "27-40111222-5", dni: "40111222", cbu: "", bruto: 890000, tipo: "Diseño", diasVacaciones: 0, hiringType: 'Dentro de convenio', fechaIngreso: '2023-09-01', obraSocial: 'SWISS MEDICAL', fechaCreacion: '01/SEP/2023', estado: 'Activo' },
  { id: 7, nombre: "Marcos Galperin", email: "marcos.g@humand.co", cuil: "", dni: "25888999", cbu: "", bruto: 550000, tipo: "Logística", diasVacaciones: 0, hiringType: 'Fuera de convenio', fechaIngreso: '2024-02-10', obraSocial: '', fechaCreacion: '10/FEB/2024', estado: 'Incompleto' },
];

const mockPayrollRuns: PayrollRun[] = [
  {
    id: 1,
    name: "Mayo 2024",
    periodStart: "2024-05-01",
    periodEnd: "2024-05-31",
    totalCost: 2472293,
    status: 'Finalizada',
    paymentDate: '2024-06-05',
    type: 'Mensual',
    includedEmployeeIds: [1, 2, 4],
    noveltiesStart: "2024-05-01",
    noveltiesEnd: "2024-05-31",
    signedCount: 3
  },
  {
    id: 2,
    name: "Junio 2024",
    periodStart: "2024-06-01",
    periodEnd: "2024-06-30",
    totalCost: 2850100,
    status: 'Aprobada',
    paymentDate: '2024-07-05',
    type: 'Mensual',
    includedEmployeeIds: [1, 2, 3, 4],
    noveltiesStart: "2024-05-25",
    noveltiesEnd: "2024-06-25",
    signedCount: 2
  },
  {
    id: 3,
    name: "Julio 2024 (Simulada)",
    periodStart: "2024-07-01",
    periodEnd: "2024-07-31",
    totalCost: 1950000,
    status: 'En revisión',
    paymentDate: '2024-08-05',
    type: 'Mensual',
    includedEmployeeIds: [1, 5],
    noveltiesStart: "2024-06-25",
    noveltiesEnd: "2024-07-25"
  }
];

export default function App() {
  const [viewMode, setViewMode] = useState<'admin' | 'employee'>('admin');
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'usuarios' | 'legajos' | 'nominas' | 'configuracion'>('usuarios');
  const [selectedPayroll, setSelectedPayroll] = useState<PayrollRun | null>(null);
  
  // Configuración de empresa
  const [companyConfig, setCompanyConfig] = useState({
    artPercentage: 2.5,
    artFixed: 450,
    lifeInsurance: 120,
    employerType: '21' as '19.5' | '21',
    zone: 'CABA'
  });
  const [isCreatingPayroll, setIsCreatingPayroll] = useState(false);
  const [isPayrollOpen, setIsPayrollOpen] = useState(true);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // --- Lógica de Negocio ---

  const processedEmployees = useMemo(() => {
    return mockEmployees.map(emp => {
      let status: 'Completo' | 'Faltan Datos' | 'Fuera de alcance' = 'Completo';
      let alerts: string[] = [];

      if (emp.hiringType !== 'Fuera de convenio') {
        status = 'Fuera de alcance';
        alerts.push(`Contratación "${emp.hiringType}" no soportada`);
      } else if (emp.bruto > MAX_BRUTO_GANANCIAS) {
        status = 'Fuera de alcance';
        alerts.push('Sueldo supera el límite del sistema (Ganancias)');
      } else if (!emp.cuil || !emp.cbu || !emp.dni || !emp.fechaIngreso || !emp.obraSocial) {
        status = 'Faltan Datos';
        if (!emp.cuil) alerts.push('Falta CUIL');
        if (!emp.dni) alerts.push('Falta DNI');
        if (!emp.cbu) alerts.push('Falta CBU');
        if (!emp.fechaIngreso) alerts.push('Falta Fecha de Ingreso');
        if (!emp.obraSocial) alerts.push('Falta Obra Social');
      }

      return { ...emp, status, alerts };
    });
  }, []);

  const readyEmployees = useMemo(() => {
    return processedEmployees.filter(e => e.status === 'Completo' && e.estado === 'Activo');
  }, [processedEmployees]);

  const totals = useMemo(() => {
    const readyOnes = processedEmployees.filter(e => e.status === 'Listo');
    const totalBruto = readyOnes.reduce((acc, emp) => {
      const plusVac = emp.diasVacaciones > 0 ? (emp.bruto / 25 * emp.diasVacaciones) - (emp.bruto / 30 * emp.diasVacaciones) : 0;
      return acc + emp.bruto + plusVac;
    }, 0);
    const totalDeducciones = totalBruto * DEDUCCIONES_PERCENT;
    const totalNetos = totalBruto - totalDeducciones;
    const totalContribuciones = totalBruto * CONTRIBUCIONES_PATRONALES_EST;
    
    return { 
      totalBruto, 
      totalNetos, 
      totalContribuciones, 
      totalCost: totalNetos + totalContribuciones,
      count: readyOnes.length 
    };
  }, [processedEmployees]);

  // --- Componentes ---

  const Sidebar = () => (
    <div className="w-64 h-screen bg-white text-slate-600 flex flex-col fixed left-0 top-0 z-50 border-r border-slate-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/50">H</div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tight leading-none">Humand</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Ecosistema Global</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          <NavItem icon={<History size={18} />} label="Estadísticas" active={false} />
          <NavItem icon={<Landmark size={18} />} label="Gana HuCoins" active={false} />
          <NavItem 
            icon={<Users size={18} />} 
            label="Usuarios" 
            active={activeTab === 'usuarios'} 
            onClick={() => setActiveTab('usuarios')} 
          />
          <NavItem icon={<Users size={18} />} label="Grupos" active={false} />
          <NavItem icon={<LayoutDashboard size={18} />} label="Segmentación" active={false} />
          
          {isAdmin && (
            <>
              <div className="pt-6 pb-2">
                <button 
                  onClick={() => setIsPayrollOpen(!isPayrollOpen)}
                  className="w-full flex items-center justify-between group px-3 py-2.5 hover:bg-slate-50 transition-all rounded-r-full relative"
                >
                  <div className="flex items-center gap-3">
                    <Wallet size={18} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
                    <span className="text-sm font-medium tracking-tight text-slate-600 group-hover:text-slate-800">Payroll</span>
                  </div>
                  <motion.div animate={{ rotate: isPayrollOpen ? 90 : 0 }}>
                    <ChevronRight size={14} className="text-slate-300" />
                  </motion.div>
                </button>
              </div>

              <AnimatePresence>
                {isPayrollOpen && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pl-8 space-y-1 overflow-hidden"
                  >
                    <SubNavItem 
                      label="Legajos" 
                      active={activeTab === 'legajos'} 
                      onClick={() => setActiveTab('legajos')} 
                    />
                    <SubNavItem 
                      label="Nóminas" 
                      active={activeTab === 'nominas'} 
                      onClick={() => {
                        setActiveTab('nominas');
                        setSelectedPayroll(null);
                        setIsCreatingPayroll(false);
                      }} 
                    />
                    <SubNavItem 
                      label="Configuración" 
                      active={activeTab === 'configuracion'} 
                      onClick={() => setActiveTab('configuracion')} 
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </nav>
      </div>

      <div className="mt-auto p-4 mb-6 mx-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Simular Admin</span>
            <button 
              onClick={() => setIsAdmin(!isAdmin)}
              className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors focus:outline-none ${isAdmin ? 'bg-blue-500' : 'bg-slate-300'}`}
            >
              <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isAdmin ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          <button 
            onClick={() => setViewMode('employee')}
            className="w-full flex items-center justify-between group hover:text-blue-600 transition-colors"
          >
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight group-hover:text-blue-600">Ver Modo Empleado</span>
            <Smartphone size={14} className="text-slate-400 group-hover:text-blue-600" />
          </button>
        </div>
      </div>
    </div>
  );

  const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick?: () => void }) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group relative ${
        active 
          ? 'bg-blue-50 text-blue-600 font-bold' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r-full" />}
      <span className={active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600 transition-colors'}>{icon}</span>
      <span className="text-sm font-medium tracking-tight">{label}</span>
    </button>
  );

  const SubNavItem = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
        active 
          ? 'text-blue-600 font-bold' 
          : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <span className={active ? 'text-blue-600' : 'text-slate-300'}>•</span>
      {label}
    </button>
  );

  const UsuariosView = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Usuarios</h2>
          <p className="text-sm text-slate-500">Acceda al listado total, agregue y elimine usuarios, y modifique permisos.</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center shadow-md rounded-lg overflow-hidden border border-blue-600">
            <button className="bg-blue-600 text-white px-4 py-2 text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors">
              <UserPlus size={18} /> Nuevo usuario
            </button>
            <div className="bg-blue-600 text-white border-l border-blue-500 px-2 h-[36px] flex items-center">
              <ChevronRight size={16} className="rotate-90" />
            </div>
          </div>
          <button className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex justify-between items-end gap-4">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-tight">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar por nombre o usuario" 
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
              />
            </div>
          </div>
          <div className="w-64 space-y-1">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-tight">Estado del usuario</label>
            <div className="relative border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600 flex justify-between items-center cursor-pointer">
              Todos
              <ChevronRight size={16} className="rotate-90 text-slate-400" />
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <span className="text-xs text-slate-500">Cantidad total: <span className="font-bold text-slate-800">{mockEmployees.length}</span> usuarios</span>
          <button className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50">
            <Download size={18} />
          </button>
        </div>

        <div className="border border-slate-100 rounded-xl overflow-hidden">
          <table className="w-full text-left table-fixed">
            <thead className="bg-[#F8FAFC]">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-5 py-4 w-1/3">Nombre</th>
                <th className="px-5 py-4">Fecha de creación <ChevronRight size={12} className="inline -rotate-90" /></th>
                <th className="px-5 py-4">Fecha de contratación</th>
                <th className="px-5 py-4">Estado <AlertCircle size={12} className="inline text-slate-400" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {mockEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
                        {emp.nombre.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <div className="font-bold text-slate-800 truncate">{emp.nombre}</div>
                        <div className="text-[11px] text-slate-400 truncate">{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-500">
                    {emp.fechaCreacion}
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-500">
                    {emp.fechaIngreso || '-'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <div className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold w-fit">Activo</div>
                        <span className="text-[10px] text-slate-400 mt-0.5">{emp.estado === 'Activo' ? emp.fechaCreacion : '-'}</span>
                      </div>
                      <button className="p-2 text-slate-300 group-hover:text-slate-500 transition-colors">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );

  const LegajosView = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Estructura de Legajos</h2>
          <p className="text-sm text-slate-500 mt-1">Legales • Impuestos • Datos Bancarios</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar legajo..." 
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 bg-white shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Empleado</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">CUIL / DNI</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Estado de Datos</th>
              <th className="px-6 py-4 text-[11px] font-bold text-slate-800 uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processedEmployees.map(emp => (
              <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-800">{emp.nombre}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-black tracking-tight">{emp.hiringType}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-mono text-slate-600">{emp.cuil || 'Sin CUIL'}</div>
                  <div className="text-[10px] text-slate-400 font-mono">DNI: {emp.dni || 'Sin DNI'}</div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      emp.status === 'Completo' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                      emp.status === 'Faltan Datos' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {emp.status}
                    </span>
                    {emp.alerts.length > 0 && (
                      <span className="text-[9px] text-red-500 font-medium">{emp.alerts[0]}</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => setEditingEmployee(emp)}
                    className="text-blue-600 text-xs font-bold uppercase hover:underline"
                  >
                    Editar / Completar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {editingEmployee && (
          <LegajoEditor employee={editingEmployee} onClose={() => setEditingEmployee(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );

  const LegajoEditor = ({ employee, onClose }: { employee: Employee, onClose: () => void }) => {
    const [localBruto, setLocalBruto] = useState(employee.bruto);
    const [localHiringType, setLocalHiringType] = useState(employee.hiringType);

    return (
      <>
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
        />
        <motion.div 
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          className="fixed right-0 top-0 h-full w-[450px] bg-white z-[70] shadow-2xl p-8 flex flex-col"
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-black text-slate-900 leading-none">Detalle de Legajo</h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="space-y-6 flex-1 overflow-y-auto pr-2">
            <DetailInput label="Nombre Completo" value={employee.nombre} readOnly />
            
            <div className="grid grid-cols-2 gap-4">
               <DetailInput label="CUIL" value={employee.cuil} />
               <DetailInput label="DNI" value={employee.dni} />
            </div>

            <DetailInput label="CBU / CVU Bancario" value={employee.cbu} />

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Contexto Legal</h5>
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700">Tipo de Contratación</label>
                  <select 
                    value={localHiringType}
                    onChange={(e) => setLocalHiringType(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Fuera de convenio">Fuera de convenio (Soportado)</option>
                    <option value="Dentro de convenio">Dentro de convenio (Mantenimiento)</option>
                    <option value="Proveedor de servicios">Proveedor de servicios</option>
                  </select>
                  {localHiringType !== 'Fuera de convenio' && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-2 p-2 bg-red-50 border border-red-100 rounded-lg">
                      <p className="text-[10px] text-red-500 font-bold">Actualmente no operamos con este tipo de contrato.</p>
                    </motion.div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <DetailInput label="Fecha de Ingreso" type="date" value={employee.fechaIngreso} />
                  <DetailInput label="Obra Social" value={employee.obraSocial} />
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
               <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">Compensación Pactada</h5>
               <DetailInput 
                label="Sueldo Bruto Mensual" 
                type="number" 
                value={localBruto.toString()} 
                onChange={(e: any) => setLocalBruto(Number(e.target.value))}
               />
               {localBruto > MAX_BRUTO_GANANCIAS && (
                 <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-3 p-3 bg-red-100 rounded-xl border border-red-200 text-[10px] text-red-700 font-bold flex gap-2">
                    <AlertCircle size={14} className="shrink-0" />
                    Este sueldo entra en 4ta Categoría (Ganancias) y no será procesado por el MVP.
                 </motion.div>
               )}
            </div>
          </div>

          <div className="pt-6 border-t mt-6">
            <button 
              onClick={onClose}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg hover:bg-black transition-all"
            >
              Guardar Cambios
            </button>
          </div>
        </motion.div>
      </>
    );
  };

  const DetailInput = ({ label, value, readOnly, type = "text", onChange }: any) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">{label}</label>
      <input 
        type={type} 
        defaultValue={value} 
        onChange={onChange}
        readOnly={readOnly}
        className={`w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all ${readOnly ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-white'}`}
      />
    </div>
  );

  const NominasView = () => {
    if (isCreatingPayroll) return <PayrollWizard onCancel={() => setIsCreatingPayroll(false)} />;
    if (selectedPayroll) return <PayrollDetails payroll={selectedPayroll} onBack={() => setSelectedPayroll(null)} />;

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Nóminas</h2>
            <p className="text-sm text-slate-500">Gestión de periodos de liquidación y pagos.</p>
          </div>
          <button 
            onClick={() => setIsCreatingPayroll(true)}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2"
          >
            <RefreshCw size={18} /> Crear Nómina
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#F8FAFC]">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
                <th className="px-6 py-4">Nombre de Nómina</th>
                <th className="px-6 py-4 text-center">Periodo</th>
                <th className="px-6 py-4 text-right">Costo Total</th>
                <th className="px-6 py-4 text-center">Estado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {mockPayrollRuns.map(run => (
                <tr key={run.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800">{run.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-black">{run.type}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-xs font-medium text-slate-600">
                      {new Date(run.periodStart).toLocaleDateString()} - {new Date(run.periodEnd).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-bold text-slate-900">$ {run.totalCost.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      run.status === 'Finalizada' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                      run.status === 'Aprobada' ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                      run.status === 'En revisión' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {run.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedPayroll(run)}
                      className="text-blue-600 text-xs font-bold uppercase hover:underline"
                    >
                      Ver Detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    );
  };

  const PayrollWizard = ({ onCancel }: { onCancel: () => void }) => {
    const [step, setStep] = useState(1);
    const [config, setConfig] = useState({
      name: '',
      start: '',
      end: '',
      type: 'Mensual',
      payment: '',
      novStart: '',
      novEnd: ''
    });
    const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
    const [generationLogs, setGenerationLogs] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = () => {
      setIsGenerating(true);
      const logs = [
        "Consultando módulo de vacaciones...",
        "Calculando plus vacacional (divisor 25)...",
        "Sincronizando con módulo de asistencias...",
        "Aplicando deducciones de ley (17%)...",
        "Calculando contribuciones patronales...",
        "Generando recibos de sueldo digitales..."
      ];
      
      let currentIdx = 0;
      const interval = setInterval(() => {
        if (currentIdx < logs.length) {
          setGenerationLogs(prev => [...prev, logs[currentIdx]]);
          currentIdx++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            onCancel(); // For prototype, go back to list
          }, 1000);
        }
      }, 800);
    };

    return (
      <div className="max-w-4xl mx-auto py-4">
        {isGenerating ? (
          <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-slate-200 text-center">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm border border-blue-100 animate-pulse">
              <RefreshCw className="animate-spin" size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-6">Generando Nómina</h3>
            <div className="space-y-3 max-w-sm mx-auto text-left">
              {generationLogs.map((log, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  key={i} 
                  className="flex items-center gap-3 text-sm text-slate-600 font-medium"
                >
                  <CheckCircle size={16} className="text-emerald-500" />
                  {log}
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <button onClick={onCancel} className="text-slate-400 hover:text-slate-800 flex items-center gap-2 font-bold text-sm">
                <ChevronRight size={18} className="rotate-180" /> Cancelar
              </button>
              <div className="flex gap-2">
                {[1, 2].map(s => (
                  <div key={s} className={`w-3 h-3 rounded-full ${step === s ? 'bg-blue-600' : 'bg-slate-200'}`} />
                ))}
              </div>
            </div>

            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200 space-y-6">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Nueva Nómina: Configuración</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <DetailInput label="Nombre de Nómina" placeholder="Ej: Diciembre 2025" value={config.name} onChange={(e: any) => setConfig({...config, name: e.target.value})} />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Tipo de Nómina</label>
                    <select className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="Mensual">Mensual (MVP)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <DetailInput label="Fecha Inicio Periodo" type="date" value={config.start} onChange={(e: any) => setConfig({...config, start: e.target.value})} />
                  <DetailInput label="Fecha Fin Periodo" type="date" value={config.end} onChange={(e: any) => setConfig({...config, end: e.target.value})} />
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <DetailInput label="Fecha de Pago" type="date" value={config.payment} onChange={(e: any) => setConfig({...config, payment: e.target.value})} />
                  <DetailInput label="Inicio Novedades" type="date" value={config.novStart} onChange={(e: any) => setConfig({...config, novStart: e.target.value})} />
                  <DetailInput label="Fin Novedades" type="date" value={config.novEnd} onChange={(e: any) => setConfig({...config, novEnd: e.target.value})} />
                </div>

                <div className="pt-6">
                  <button 
                    onClick={() => setStep(2)}
                    disabled={!config.name}
                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-lg hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    Siguiente: Selección de Legajos <ArrowRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Selección de Legajos</h3>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {selectedEmployees.length} seleccionados de {readyEmployees.length}
                    </div>
                  </div>

                  <div className="border border-slate-100 rounded-2xl overflow-hidden max-h-[400px] overflow-y-auto">
                    <table className="w-full text-left">
                      <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200">
                        <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          <th className="px-6 py-3 w-12">
                            <input 
                              type="checkbox" 
                              checked={selectedEmployees.length === readyEmployees.length}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedEmployees(readyEmployees.map(e => e.id));
                                else setSelectedEmployees([]);
                              }}
                            />
                          </th>
                          <th className="px-6 py-3 text-left">Empleado</th>
                          <th className="px-6 py-3 text-right">Bruto Pactado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {readyEmployees.map(emp => (
                          <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <input 
                                type="checkbox" 
                                checked={selectedEmployees.includes(emp.id)}
                                onChange={(e) => {
                                  if (e.target.checked) setSelectedEmployees([...selectedEmployees, emp.id]);
                                  else setSelectedEmployees(selectedEmployees.filter(id => id !== emp.id));
                                }}
                              />
                            </td>
                            <td className="px-6 py-4 font-bold text-slate-700 text-sm">{emp.nombre}</td>
                            <td className="px-6 py-4 text-right font-bold text-slate-900 text-sm">$ {emp.bruto.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-8 flex gap-4">
                    <button onClick={() => setStep(1)} className="flex-1 border border-slate-200 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-50">Volver</button>
                    <button 
                      onClick={handleGenerate}
                      disabled={selectedEmployees.length === 0}
                      className="flex-[2] bg-blue-600 text-white py-4 rounded-xl font-black text-lg hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      Generar Nómina Seleccionada <CheckCircle size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    );
  };

  const PayrollDetails = ({ payroll, onBack }: { payroll: PayrollRun, onBack: () => void }) => {
    const [currentPayroll, setCurrentPayroll] = useState(payroll);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [viewingPayslip, setViewingPayslip] = useState<Employee | null>(null);
    const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
    
    const included = mockEmployees.filter(e => currentPayroll.includedEmployeeIds.includes(e.id));
    const isEditingAllowed = currentPayroll.status === 'En revisión';

    const handleApprove = () => {
      setCurrentPayroll({ ...currentPayroll, status: 'Aprobada', signedCount: 0 });
      setShowApproveModal(false);
    };

    const handleFinalize = () => {
      setCurrentPayroll({ ...currentPayroll, status: 'Finalizada' });
    };

    const handleCancel = () => {
      if(confirm('¿Seguro quieres cancelar esta nómina? Los datos se perderán.')) {
        setCurrentPayroll({ ...currentPayroll, status: 'Cancelada' });
      }
    };

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="text-slate-400 hover:text-slate-800 p-2 hover:bg-slate-100 rounded-full transition-all">
              <ChevronRight size={24} className="rotate-180" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">{currentPayroll.name}</h2>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                  currentPayroll.status === 'Finalizada' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                  currentPayroll.status === 'Aprobada' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                }`}>{currentPayroll.status}</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Periodo: {new Date(currentPayroll.periodStart).toLocaleDateString()} al {new Date(currentPayroll.periodEnd).toLocaleDateString()}</p>
            </div>
          </div>
          
          <div className="flex gap-3">
             {currentPayroll.status === 'En revisión' && (
               <>
                 <button onClick={handleCancel} className="px-4 py-2 text-red-500 text-xs font-bold uppercase hover:bg-red-50 rounded-xl transition-all">Cancelar Nómina</button>
                 <button 
                  onClick={() => setShowApproveModal(true)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl text-xs font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2"
                 >
                   <CheckCircle size={16} /> Aprobar Nómina
                 </button>
               </>
             )}
             {currentPayroll.status === 'Aprobada' && (
               <button 
                onClick={handleFinalize}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-black shadow-xl hover:bg-black transition-all flex items-center gap-2"
               >
                 <ShieldCheck size={16} /> Finalizar Ciclo de Nómina
               </button>
             )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Costo Neto Total</p>
            <p className="text-2xl font-black text-blue-600 tracking-tight">$ {currentPayroll.totalCost.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Legajos en Nómina</p>
            <p className="text-2xl font-black text-slate-800 tracking-tight">{currentPayroll.includedEmployeeIds.length}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Recibos de Sueldo</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-black text-slate-800 tracking-tight">
                {currentPayroll.status === 'En revisión' ? 'Borrador' : `${currentPayroll.signedCount || 0}/${currentPayroll.includedEmployeeIds.length}`}
              </p>
              {currentPayroll.status === 'Aprobada' && (
                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded">
                  {Math.round(((currentPayroll.signedCount || 0) / currentPayroll.includedEmployeeIds.length) * 100)}% Firmado
                </span>
              )}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center gap-2">
             <button className="text-[10px] font-black text-slate-600 border border-slate-200 py-1.5 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-2"><Download size={14} /> Exportar Banco</button>
             <button className="text-[10px] font-black text-slate-600 border border-slate-200 py-1.5 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-2"><FileText size={14} /> Exportar AFIP</button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] border-b border-slate-200">
               <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                 <th className="px-6 py-4">Empleado</th>
                 <th className="px-6 py-4 text-right">Bruto Pactado</th>
                 <th className="px-6 py-4 text-right">Aportes (17%)</th>
                 <th className="px-6 py-4 text-right font-black text-slate-900 border-l border-slate-100">Neto a Pagar</th>
                 <th className="px-6 py-4 text-center">Acciones</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {included.map(emp => {
                 const ded = emp.bruto * 0.17;
                 const net = emp.bruto - ded;
                 return (
                   <tr key={emp.id} className="hover:bg-slate-50 transition-colors group">
                     <td className="px-6 py-4">
                        <div className="font-black text-slate-800">{emp.nombre}</div>
                        <div className="text-[10px] text-slate-400 font-mono">CUIL: {emp.cuil}</div>
                     </td>
                     <td className="px-6 py-4 text-right">
                        {editingEmployeeId === emp.id ? (
                          <input 
                            type="number" 
                            defaultValue={emp.bruto}
                            className="w-24 border border-blue-200 rounded px-2 py-1 text-right text-sm"
                            onBlur={() => setEditingEmployeeId(null)}
                            autoFocus
                          />
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                             <span className="font-medium text-slate-600">$ {emp.bruto.toLocaleString()}</span>
                             {isEditingAllowed && (
                               <button onClick={() => setEditingEmployeeId(emp.id)} className="opacity-0 group-hover:opacity-100 p-1 text-blue-500 hover:bg-blue-50 rounded transition-all">
                                 <RefreshCw size={12} />
                               </button>
                             )}
                          </div>
                        )}
                     </td>
                     <td className="px-6 py-4 text-right text-red-500">-$ {ded.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                     <td className="px-6 py-4 text-right font-black text-slate-900 border-l border-slate-100">$ {net.toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                     <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => setViewingPayslip(emp)}
                            className="bg-slate-100 text-slate-600 p-2 rounded-lg hover:bg-slate-200 transition-all shadow-sm"
                          >
                            <FileText size={16} />
                          </button>
                          {isEditingAllowed && (
                            <button className="text-red-400 p-2 hover:bg-red-50 rounded-lg transition-all">
                               <AlertCircle size={16} />
                            </button>
                          )}
                        </div>
                     </td>
                   </tr>
                 );
               })}
            </tbody>
          </table>
        </div>

        {/* Modal Recibo de Sueldo */}
        <AnimatePresence>
          {viewingPayslip && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setViewingPayslip(null)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 flex flex-col max-h-[90vh]"
              >
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
                   <h4 className="font-black text-slate-900 uppercase tracking-tight">Recibo de Sueldo Ley 20.744</h4>
                   <button onClick={() => setViewingPayslip(null)} className="p-2 hover:bg-slate-200 rounded-full">
                     <AlertCircle size={20} className="rotate-45" />
                   </button>
                </div>
                <div className="p-10 overflow-y-auto space-y-8">
                   <div className="flex justify-between border-b pb-6 border-slate-100">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Empresa</p>
                        <p className="text-lg font-black text-slate-900">Humand Corp S.A.</p>
                        <p className="text-xs text-slate-500 font-mono">CUIT: 30-71644455-9</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Periodo Liquidado</p>
                        <p className="text-lg font-black text-blue-600">{currentPayroll.name}</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Empleado</p>
                        <p className="font-bold text-slate-900">{viewingPayslip.nombre}</p>
                        <p className="text-xs text-slate-500">{viewingPayslip.tipo} • {viewingPayslip.hiringType}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">CUIL / DNI</p>
                        <p className="font-mono text-xs text-slate-700">{viewingPayslip.cuil} / {viewingPayslip.dni}</p>
                      </div>
                   </div>

                   <div className="border border-slate-100 rounded-2xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 font-black uppercase text-[9px] tracking-widest">
                            <th className="px-4 py-3 text-left">Concepto</th>
                            <th className="px-4 py-3 text-right">Haberes</th>
                            <th className="px-4 py-3 text-right">Deducciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="px-4 py-3 font-medium text-slate-700">Sueldo Básico Mensual</td>
                            <td className="px-4 py-3 text-right">$ {viewingPayslip.bruto.toLocaleString()}</td>
                            <td></td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 text-slate-500">Jubilación (11%)</td>
                            <td></td>
                            <td className="px-4 py-3 text-right text-red-500">$ {(viewingPayslip.bruto * 0.11).toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 text-slate-500">Obra Social (3%)</td>
                            <td></td>
                            <td className="px-4 py-3 text-right text-red-500">$ {(viewingPayslip.bruto * 0.03).toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 text-slate-500">Ley 19.032 (3%)</td>
                            <td></td>
                            <td className="px-4 py-3 text-right text-red-500">$ {(viewingPayslip.bruto * 0.03).toLocaleString(undefined, {maximumFractionDigits:0})}</td>
                          </tr>
                        </tbody>
                        <tfoot className="bg-slate-900 text-white font-black">
                          <tr>
                            <td className="px-4 py-4 uppercase text-[10px] tracking-widest">Neto a cobrar</td>
                            <td colSpan={2} className="px-4 py-4 text-right text-xl">
                              $ {(viewingPayslip.bruto * 0.83).toLocaleString(undefined, {maximumFractionDigits:0})}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                   </div>

                   <div className="flex justify-between items-center pt-6 opacity-30 italic text-[10px] text-slate-400">
                      <div>Documento firmado digitalmente vía Humand Signature</div>
                      <div>ID Transacción: humand_pay_{Math.random().toString(36).substring(7)}</div>
                   </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal Confirmación de Aprobación */}
        <AnimatePresence>
          {showApproveModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowApproveModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              />
              <motion.div 
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl relative z-10 p-10 text-center"
              >
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck size={36} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Confirmar Aprobación</h3>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                  Al aprobar esta nómina, los recibos de sueldo se generarán automáticamente y se enviarán a los colaboradores para su firma digital. <b>Esta acción es irreversible</b>.
                </p>
                <div className="space-y-3">
                  <button 
                    onClick={handleApprove}
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-black text-lg hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
                  >
                    Sí, Aprobar y Enviar
                  </button>
                  <button 
                    onClick={() => setShowApproveModal(false)}
                    className="w-full bg-slate-50 text-slate-500 py-3 rounded-xl font-bold hover:bg-slate-100 transition-all text-xs uppercase"
                  >
                    Volver y revisar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const ConfigView = () => (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-4xl">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2">Configuración de Empresa</h2>
          <p className="text-slate-500 font-medium">Define las variables legales y costos operativos globales.</p>
        </div>
        <div className="flex gap-2">
           <div className="px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg text-[10px] font-black uppercase tracking-widest">Modo Edición</div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="p-10 space-y-10">
          {/* Section: ART */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                <ShieldCheck size={20} />
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Aseguradora de Riesgos del Trabajo (ART)</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Alícuota Variable (%)</label>
                <div className="relative group">
                  <input 
                    type="number" 
                    value={companyConfig.artPercentage}
                    onChange={(e) => setCompanyConfig({...companyConfig, artPercentage: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">%</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Costo Fijo por Legajo ($)</label>
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">$</span>
                  <input 
                    type="number" 
                    value={companyConfig.artFixed}
                    onChange={(e) => setCompanyConfig({...companyConfig, artFixed: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="h-px bg-slate-100" />

          {/* Section: Contribuciones */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Landmark size={20} />
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cargas Sociales y Seguros</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo de Empleador (Contribuciones AFIP)</label>
                  <div className="p-1.5 bg-slate-50 rounded-2xl border border-slate-100 flex gap-2">
                    <button 
                      onClick={() => setCompanyConfig({...companyConfig, employerType: '21'})}
                      className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all ${companyConfig.employerType === '21' ? 'bg-white text-blue-600 shadow-md border border-blue-50' : 'text-slate-500 hover:bg-slate-100/50'}`}
                    >
                      Servicios (21%)
                    </button>
                    <button 
                      onClick={() => setCompanyConfig({...companyConfig, employerType: '19.5'})}
                      className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all ${companyConfig.employerType === '19.5' ? 'bg-white text-blue-600 shadow-md border border-blue-50' : 'text-slate-500 hover:bg-slate-100/50'}`}
                    >
                      Pymes (19.5%)
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Seguro de Vida Obligatorio</label>
                  <div className="relative group">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-500 font-black">$</span>
                    <input 
                      type="number" 
                      value={companyConfig.lifeInsurance}
                      onChange={(e) => setCompanyConfig({...companyConfig, lifeInsurance: parseFloat(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Zona / Localidad de Operación</label>
                  <div className="relative group">
                    <select 
                      value={companyConfig.zone}
                      onChange={(e) => setCompanyConfig({...companyConfig, zone: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none focus:bg-white transition-all"
                    >
                      <option value="CABA">CABA - Buenos Aires</option>
                      <option value="GBA">GBA - Gran Buenos Aires</option>
                      <option value="CORDOBA">Córdoba</option>
                      <option value="STA_FE">Santa Fe</option>
                      <option value="MENDOZA">Mendoza</option>
                      <option value="PATAGONIA">Zona Patagónica (Alic. Diferencial)</option>
                    </select>
                    <ChevronRight size={18} className="absolute right-5 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                  </div>
                  <p className="text-[9px] text-slate-400 uppercase font-black px-1 pt-1 opacity-70">Afecta el coeficiente de reducción de contribuciones.</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="bg-slate-50 p-6 px-10 flex items-center justify-between border-t border-slate-100">
           <div className="flex items-center gap-3">
             <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sincronizado con Humand Core engine</p>
           </div>
           <button className="bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all">
             Guardar Configuración
           </button>
        </div>
      </div>
    </motion.div>
  );


  // --- Vista de Empleado (Mobile) ---

  const EmployeeView = () => {
    const [currentScreen, setCurrentScreen] = useState<'inicio' | 'chats' | 'apps' | 'recon' | 'perfil'>('inicio');
    const [activeApp, setActiveApp] = useState<string | null>(null);
    const [selectedPayslipId, setSelectedPayslipId] = useState<number | null>(null);
    const [isSigning, setIsSigning] = useState(false);
    const [hasSigned, setHasSigned] = useState(false);
    const [showSurvey, setShowSurvey] = useState(false);

    const currentUser = mockEmployees[0]; // Juan Pérez
    const pendingPayslips = mockPayrollRuns.filter(r => r.status === 'Aprobada' && r.includedEmployeeIds.includes(currentUser.id));
    const previousPayslips = mockPayrollRuns.filter(r => r.status === 'Finalizada' && r.includedEmployeeIds.includes(currentUser.id));

    const apps = [
      { id: 'tramites', name: 'Formularios y Trámites', icon: <ClipboardList size={24} />, color: 'bg-indigo-50 text-indigo-500' },
      { id: 'personas', name: 'Personas', icon: <User size={24} />, color: 'bg-blue-50 text-blue-500' },
      { id: 'turnos', name: 'Turnos', icon: <Calendar size={24} />, color: 'bg-amber-50 text-amber-500' },
      { id: 'horario', name: 'Control horario', icon: <Clock size={24} />, color: 'bg-emerald-50 text-emerald-500' },
      { id: 'organigrama', name: 'Organigrama', icon: <Network size={24} />, color: 'bg-orange-50 text-orange-500' },
      { id: 'archivos', name: 'Archivos', icon: <Folder size={24} />, color: 'bg-yellow-50 text-yellow-600' },
      { id: 'documentos', name: 'Mis recibos de sueldo', icon: <FileText size={24} />, color: 'bg-pink-50 text-pink-500', badge: pendingPayslips.length > 0 && !hasSigned ? pendingPayslips.length : 0 },
      { id: 'onboarding', name: 'Onboarding', icon: <ClipboardList size={24} />, color: 'bg-cyan-50 text-cyan-500' },
      { id: 'encuestas', name: 'Encuestas', icon: <Smile size={24} />, color: 'bg-indigo-50 text-indigo-500', badge: 16 },
      { id: 'marketplace', name: 'Marketplace', icon: <ShoppingBag size={24} />, color: 'bg-red-50 text-red-500' },
      { id: 'vacaciones', name: 'Vacaciones y permisos', icon: <Calendar size={24} />, color: 'bg-blue-50 text-blue-500' },
      { id: 'desempeño', name: 'Desempeño', icon: <Rocket size={24} />, color: 'bg-orange-50 text-orange-500' },
    ];

    const handleSign = () => {
      setIsSigning(true);
      setTimeout(() => {
        setIsSigning(false);
        setHasSigned(true);
        setShowSurvey(true);
      }, 2000);
    };

    const renderScreen = () => {
      if (activeApp === 'documentos') {
        if (selectedPayslipId) {
          const run = mockPayrollRuns.find(r => r.id === selectedPayslipId)!;
          return (
            <motion.div initial={{ x: 300 }} animate={{ x: 0 }} className="flex flex-col h-full bg-white">
              <div className="p-4 flex items-center border-b border-slate-100 sticky top-0 bg-white z-10">
                <button onClick={() => setSelectedPayslipId(null)} className="p-2 -ml-2"><ChevronRight size={24} className="rotate-180" /></button>
                <h2 className="flex-1 text-center font-bold text-slate-800">Recibo de Sueldo</h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-black text-slate-900 leading-tight">Humand Corp S.A.</h3>
                      <p className="text-[10px] text-slate-500 font-mono">CUIT: 30-71644455-9</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Periodo</p>
                      <p className="font-bold text-blue-600">{run.name}</p>
                    </div>
                  </div>
                  <div className="space-y-4 pt-4 border-t border-slate-200">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Sueldo Básico</span>
                      <span className="font-bold">$ {currentUser.bruto.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-red-500">
                      <span>Deducciones (17%)</span>
                      <span>-$ {(currentUser.bruto * 0.17).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                    </div>
                    <div className="flex justify-between text-base font-black text-slate-900 border-t border-slate-200 pt-2">
                       <span>NETO A COBRAR</span>
                       <span>$ {(currentUser.bruto * 0.83).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                    </div>
                  </div>
                </div>
                
                {!hasSigned && run.status === 'Aprobada' ? (
                  <button 
                    onClick={handleSign}
                    disabled={isSigning}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    {isSigning ? (
                      <RefreshCw size={24} className="animate-spin" />
                    ) : (
                      <><Signature size={24} /> FIRMAR RECIBO</>
                    )}
                  </button>
                ) : (
                  <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm border border-emerald-100">
                    <CheckCircle size={20} /> Recibo Firmado Digitalmente
                  </div>
                )}
                
                <div className="p-4 bg-slate-50 rounded-2xl text-[10px] text-slate-400 text-center italic">
                   Este documento tiene validez legal bajo la Ley 20.744 de Contrato de Trabajo de la República Argentina.
                </div>
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col h-full bg-[#F8FAFC]">
            <div className="p-4 bg-white flex items-center border-b border-slate-100 sticky top-0 z-10">
              <button onClick={() => setActiveApp(null)} className="p-2 -ml-2"><ChevronRight size={24} className="rotate-180" /></button>
              <h2 className="flex-1 text-center font-bold text-slate-800">Mis recibos de sueldo</h2>
            </div>
            
            <div className="p-4 space-y-6">
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Pendientes de firma</h3>
                {pendingPayslips.length > 0 && !hasSigned ? (
                  pendingPayslips.map(run => (
                    <button 
                      key={run.id}
                      onClick={() => setSelectedPayslipId(run.id)}
                      className="w-full bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all mb-3"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                          <FileText size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-black text-slate-800">Recibo {run.name}</p>
                          <p className="text-xs text-slate-400 font-medium">Listo para firmar • Pendiente</p>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                         <ChevronRight size={18} />
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-center">
                    <CheckCircle size={32} className="mx-auto text-slate-300 mb-2" />
                    <p className="text-slate-400 text-sm font-medium">No tienes documentos pendientes</p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Historial</h3>
                <div className="space-y-3">
                  {previousPayslips.map(run => (
                    <button 
                      key={run.id}
                      className="w-full bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4 opacity-70">
                        <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
                          <FileText size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-slate-800">Recibo {run.name}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-black tracking-tight">Liquidado • Finalizado</p>
                        </div>
                      </div>
                      <Download size={20} className="text-slate-300 hover:text-slate-600" />
                    </button>
                  ))}
                  {hasSigned && pendingPayslips.map(run => (
                    <button 
                      key={run.id + '_signed'}
                      className="w-full bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4 opacity-70">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                          <Check size={24} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-slate-800">Recibo {run.name}</p>
                          <p className="text-[10px] text-emerald-500 uppercase font-black">Firmado el {new Date().toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Download size={20} className="text-slate-300" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        );
      }

      switch (currentScreen) {
        case 'inicio':
          return (
            <div className="p-6 space-y-8">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Hola, Juan</h1>
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-xs shadow-lg shadow-blue-100">JP</div>
              </div>

              {pendingPayslips.length > 0 && !hasSigned && (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="bg-blue-600 p-6 rounded-[2rem] text-white shadow-xl shadow-blue-200 relative overflow-hidden"
                >
                  <div className="relative z-10 text-left">
                    <div className="flex items-center gap-2 mb-2 font-bold text-blue-200 text-[10px] uppercase tracking-widest">
                      <Bell size={14} /> Recordatorio
                    </div>
                    <h3 className="text-xl font-black mb-1">Recibo de Sueldo</h3>
                    <p className="text-blue-100 text-xs font-medium mb-4">Tienes un nuevo recibo de sueldo listo para ser firmado digitalmente.</p>
                    <button 
                      onClick={() => { setActiveApp('documentos'); setSelectedPayslipId(pendingPayslips[0].id); }}
                      className="bg-white text-blue-600 px-6 py-2.5 rounded-xl font-black text-xs shadow-lg active:scale-95 transition-all text-left"
                    >
                      VER Y FIRMAR
                    </button>
                  </div>
                  <FileText size={120} className="absolute -bottom-10 -right-10 text-white/10 rotate-12" />
                </motion.div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center shadow-sm">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-3">
                    <Calendar size={24} />
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Vacaciones</p>
                  <p className="text-2xl font-black text-slate-900">14 <span className="text-xs text-slate-400">Días</span></p>
                </div>
                <div className="bg-white p-5 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center shadow-sm">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-3">
                    <Star size={24} />
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Reconoc.</p>
                  <p className="text-2xl font-black text-slate-900">128</p>
                </div>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 text-center space-y-4">
                <h4 className="font-black text-slate-800 text-sm">¿Cómo te sientes hoy?</h4>
                <div className="flex justify-center gap-4">
                  {['😢', '😐', '😊', '🤩'].map(e => <button key={e} className="text-3xl hover:scale-125 transition-transform">{e}</button>)}
                </div>
              </div>
            </div>
          );
        case 'apps':
          return (
            <div className="p-6">
              <div className="flex justify-between items-center mb-6 px-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Apps</h1>
                <Search size={20} className="text-slate-400" />
              </div>
              <div className="grid grid-cols-3 gap-y-8 gap-x-4">
                {apps.map(app => (
                  <button 
                    key={app.id} 
                    onClick={() => setActiveApp(app.id)}
                    className="flex flex-col items-center gap-2 group relative"
                  >
                    <div className={`w-16 h-16 ${app.color} rounded-[1.5rem] flex items-center justify-center shadow-sm group-active:scale-90 transition-all`}>
                      {app.icon}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 text-center leading-tight h-8 flex items-center justify-center">{app.name}</span>
                    {app.badge ? (
                      <div className="absolute top-0 right-1 w-6 h-6 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                        {app.badge}
                      </div>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          );
        case 'perfil':
          return (
            <div className="p-6 space-y-6">
              <div className="text-center py-8">
                 <div className="w-24 h-24 bg-slate-100 rounded-[2.5rem] flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-xl">
                   <User size={48} className="text-slate-300" />
                 </div>
                 <h2 className="text-2xl font-black text-slate-900">{currentUser.nombre}</h2>
                 <p className="text-sm text-slate-500 font-medium">{currentUser.tipo} • {currentUser.email}</p>
              </div>

              <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                <button className="w-full p-4 flex items-center justify-between border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-slate-400" />
                    <span className="text-sm font-bold text-slate-700">Mi información personal</span>
                  </div>
                  <ChevronRight size={18} className="text-slate-300" />
                </button>
                <button 
                  onClick={() => setViewMode('admin')}
                  className="w-full p-4 flex items-center justify-between border-b border-slate-50 hover:bg-blue-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck size={20} className="text-blue-500" />
                    <span className="text-sm font-bold text-blue-600">Panel de Control Admin</span>
                  </div>
                  <ChevronRight size={18} className="text-blue-300 group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={() => setViewMode('admin')}
                  className="w-full p-4 flex items-center justify-between text-red-500 hover:bg-red-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <LogOut size={20} />
                    <span className="text-sm font-bold">Cerrar sesión</span>
                  </div>
                </button>
              </div>
            </div>
          );
        default:
          return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-10 text-center">
              <Smartphone size={64} className="mb-4 opacity-20" />
              <p className="font-bold mb-2">Módulo en construcción</p>
              <p className="text-xs">Estamos trabajando para traerte esta funcionalidad pronto.</p>
            </div>
          );
      }
    };

    return (
      <div className="h-screen bg-slate-900 flex items-center justify-center py-10">
        {/* Mobile Mockup */}
        <div className="relative w-[375px] h-full max-h-[812px] bg-white rounded-[3rem] shadow-2xl overflow-hidden border-8 border-slate-800 flex flex-col">
          {/* Notch Area */}
          <div className="h-10 flex items-center justify-center relative shrink-0">
             <div className="w-1/3 h-5 bg-slate-800 rounded-b-2xl absolute top-0" />
          </div>

          <main className="flex-1 overflow-y-auto overflow-x-hidden">
            {renderScreen()}
          </main>

          {/* Bottom Nav */}
          <nav className="shrink-0 bg-white/80 backdrop-blur-md border-t border-slate-100 h-20 flex items-center justify-around px-2 z-40">
            <button onClick={() => { setCurrentScreen('inicio'); setActiveApp(null); }} className={`flex flex-col items-center gap-1 min-w-[60px] transition-all ${currentScreen === 'inicio' ? 'text-blue-600' : 'text-slate-400'}`}>
              <Home size={22} className={currentScreen === 'inicio' ? 'fill-current' : ''} />
              <span className="text-[10px] font-bold">Inicio</span>
            </button>
            <button onClick={() => { setCurrentScreen('chats'); setActiveApp(null); }} className={`flex flex-col items-center gap-1 min-w-[60px] transition-all ${currentScreen === 'chats' ? 'text-blue-600' : 'text-slate-400'}`}>
              <MessageSquare size={22} />
              <span className="text-[10px] font-bold">Chats</span>
            </button>
            <button onClick={() => { setCurrentScreen('apps'); setActiveApp(null); }} className={`flex flex-col items-center gap-1 min-w-[60px] relative transition-all ${currentScreen === 'apps' ? 'text-blue-600' : 'text-slate-400'}`}>
              <div className="relative">
                <LayoutGrid size={22} />
                {(pendingPayslips.length > 0 && !hasSigned) && <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full border border-white" />}
              </div>
              <span className="text-[10px] font-bold">Apps</span>
              {currentScreen === 'apps' && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-blue-600 rounded-full mt-0.5" />}
            </button>
            <button onClick={() => { setCurrentScreen('recon'); setActiveApp(null); }} className={`flex flex-col items-center gap-1 min-w-[60px] transition-all ${currentScreen === 'recon' ? 'text-blue-600' : 'text-slate-400'}`}>
              <Star size={22} />
              <span className="text-[10px] font-bold">Reconoc.</span>
            </button>
            <button onClick={() => { setCurrentScreen('perfil'); setActiveApp(null); }} className={`flex flex-col items-center gap-1 min-w-[60px] transition-all ${currentScreen === 'perfil' ? 'text-blue-600' : 'text-slate-400'}`}>
              <User size={22} />
              <span className="text-[10px] font-bold">Perfil</span>
            </button>
          </nav>

          {/* Survey Tool Modals */}
          <AnimatePresence>
            {showSurvey && (
              <div className="absolute inset-0 z-[100] flex items-end">
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => setShowSurvey(false)}
                  className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }}
                  className="bg-white w-full rounded-t-[3rem] p-10 relative z-10 text-center shadow-top shadow-2xl"
                >
                  <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8" />
                  <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <Smile size={48} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2 leading-tight tracking-tight">¡Recibo firmado!</h3>
                  <p className="text-slate-500 text-sm mb-8 leading-relaxed px-4">Nos importa tu opinión. ¿Cómo fue tu experiencia hoy?</p>
                  <div className="flex justify-center gap-5 mb-10">
                    {['😞', '😐', '🙂', '🤩'].map(e => <button key={e} onClick={() => setShowSurvey(false)} className="text-4xl hover:scale-125 transition-transform active:scale-95"> {e} </button>)}
                  </div>
                  <button 
                    onClick={() => setShowSurvey(false)}
                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-lg shadow-xl shadow-slate-200 active:scale-98 transition-all"
                  >
                    CONTINUAR
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Helper to switch back */}
        <button 
          onClick={() => setViewMode('admin')}
          className="fixed top-8 right-8 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-2xl backdrop-blur-md border border-white/10 flex items-center gap-2 font-black text-xs uppercase transition-all"
        >
          <LogOut size={18} /> Salir de Modo Empleado
        </button>
      </div>
    );
  };

  const StatCard = ({ label, value, color }: { label: string, value: string, color: 'blue' | 'slate' | 'blue-dark' }) => {
    const colors = {
      blue: 'bg-slate-50 border-slate-100 text-slate-800',
      slate: 'bg-slate-50 border-slate-100 text-slate-600',
      'blue-dark': 'bg-blue-50 border-blue-100 text-blue-700'
    };
    return (
      <div className={`p-4 rounded-xl border ${colors[color]} shadow-sm`}>
        <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${color === 'blue-dark' ? 'text-blue-600' : 'text-slate-400'}`}>{label}</p>
        <p className="text-2xl font-black tabular-nums tracking-tighter">{value}</p>
      </div>
    );
  };

  // --- Render Principal ---

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans selection:bg-blue-100 selection:text-blue-900">
      {viewMode === 'admin' ? (
        <>
          <Sidebar />
          
          <main className="flex-1 ml-64 flex flex-col">
            {/* Top Header Simulation */}
            <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40">
               <div className="flex gap-4">
                 <div className="flex items-center gap-2">
                   <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md">H</div>
                   <div>
                     <span className="block text-sm font-black text-slate-900 tracking-tight leading-none">Humand</span>
                     {isAdmin && <span className="bg-slate-100 text-[10px] text-slate-500 px-1.5 py-0.5 rounded font-black mt-1 inline-block">ADMIN</span>}
                   </div>
                 </div>
               </div>

               <div className="flex items-center gap-6">
                  <button className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border border-blue-100 hover:bg-blue-100 transition-all">
                    <RefreshCw size={14} /> Nuevos lanzamientos
                  </button>
                  
                  <div className="flex items-center gap-4 text-slate-400">
                    <AlertCircle size={20} />
                    <Landmark size={20} />
                    <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-black">
                      SP
                    </div>
                  </div>
               </div>
            </header>

            <div className="p-8 pb-20">
              {!isAdmin ? (
                <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
                  <motion.div 
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="w-32 h-32 bg-slate-100 text-slate-300 rounded-[2.5rem] flex items-center justify-center mb-8 border border-slate-200 shadow-inner"
                  >
                    <ShieldCheck size={64} />
                  </motion.div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Acceso Restringido</h2>
                  <p className="text-slate-500 max-w-md mx-auto text-lg leading-relaxed mb-10">
                    El módulo de Nómina es un entorno sensible. Por favor, activa el switch <b>Simular Admin</b> en la barra lateral para ver el prototipo.
                  </p>
                  <div className="flex items-center gap-4 py-4 px-8 bg-blue-50 border border-blue-100 rounded-[1.5rem] text-blue-700 animate-pulse font-bold">
                     <ArrowRight size={20} className="rotate-180" />
                     Activa la simulación aquí
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    {activeTab === 'usuarios' && <UsuariosView />}
                    {activeTab === 'legajos' && <LegajosView />}
                    {activeTab === 'nominas' && <NominasView />}
                    {activeTab === 'configuracion' && <ConfigView />}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Footer info */}
            {isAdmin && (
               <footer className="fixed bottom-0 right-0 left-64 bg-white border-t border-slate-200 px-8 py-3 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest z-40 shadow-sm">
                  <div className="flex gap-4">
                    <span className="text-slate-500">Versión: MVP-v1.0.4</span>
                    <span className="text-blue-600/50">Jurisdicción: Argentina (LCT 20.744)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Sincronizado con Humand Core
                  </div>
               </footer>
            )}
          </main>
        </>
      ) : (
        <EmployeeView />
      )}
    </div>
  );
}
