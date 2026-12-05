import React, { useState } from 'react';
import { useFormData } from './hooks/useFormData';
import IdentificacionTab from './components/IdentificacionTab';
import DiagnosticoTab from './components/DiagnosticoTab';
import ProfesionalTab from './components/ProfesionalTab';
import ResultadosTab from './components/ResultadosTab';
import PruebasPedagogicasTab from './components/PruebasPedagogicasTab';
import DocumentosPie from './documentos-pie/DocumentosPie';
import './styles/App.css';

// Adaptador: Documentos PIE lee los datos de las demás pestañas
function DocumentosPieTab({ data, datosIdentificacion, datosDiagnostico, datosProfesional }) {
  return (
    <DocumentosPie
      identificacion={datosIdentificacion}
      diagnostico={datosDiagnostico}
      profesional={datosProfesional}
      resultados={data}
    />
  );
}

function App() {
  const [activeTab, setActiveTab] = useState(0);
  const {
    formData,
    updateIdentificacion,
    updateDiagnostico,
    updateProfesional,
    updateResultados,
    updatePruebasPedagogicas,
    getAllData,
    resetAllData
  } = useFormData();

  const tabs = [
    { id: 0, name: 'Identificación', component: IdentificacionTab, dataKey: 'identificacion', updateFn: updateIdentificacion },
    { id: 1, name: 'Diagnóstico', component: DiagnosticoTab, dataKey: 'diagnostico', updateFn: updateDiagnostico },
    { id: 2, name: 'Profesional', component: ProfesionalTab, dataKey: 'profesional', updateFn: updateProfesional },
    { id: 3, name: 'Pruebas Pedagógicas', component: PruebasPedagogicasTab, dataKey: 'pruebasPedagogicas', updateFn: updatePruebasPedagogicas },
    { id: 4, name: 'Resultados', component: ResultadosTab, dataKey: 'resultados', updateFn: updateResultados },
    { id: 5, name: 'Documentos PIE', component: DocumentosPieTab, dataKey: 'resultados', updateFn: updateResultados }
  ];

  const handleNextTab = () => {
    if (activeTab < tabs.length - 1) {
      setActiveTab(activeTab + 1);
    }
  };

  const handlePrevTab = () => {
    if (activeTab > 0) {
      setActiveTab(activeTab - 1);
    }
  };

  const handleExportData = () => {
    const allData = getAllData();
    console.log('Datos completos para exportar:', allData);
    
    // Aquí se pueden agregar funciones adicionales como:
    // - Guardar en localStorage
    // - Enviar a una API
    // - Descargar como JSON
    // - Pasar a la siguiente fase de evaluación
    
    alert('Datos guardados exitosamente. Listos para la siguiente fase de evaluación.');
  };

  const handleReset = () => {
    if (window.confirm('¿Está seguro que desea limpiar todos los datos? Esta acción no se puede deshacer.')) {
      resetAllData();
      setActiveTab(0);
      alert('Todos los datos han sido eliminados.');
    }
  };

  const currentTab = tabs[activeTab];
  const TabComponent = currentTab.component;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1 className="header-title">EVATEST 3.0</h1>
          <p className="header-subtitle">Evaluación Integral de Aprendizajes</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="tabs-container">
          {/* Tabs Header */}
          <div className="tabs-header">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <TabComponent
            data={formData[currentTab.dataKey]}
            updateData={currentTab.updateFn}
            datosIdentificacion={formData.identificacion}
            datosDiagnostico={formData.diagnostico}
            datosProfesional={formData.profesional}
          />

          {/* Navigation Buttons */}
          <div className="navigation-buttons">
            <div>
              {activeTab > 0 && (
                <button className="button button-secondary" onClick={handlePrevTab}>
                  ← Anterior
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="button button-secondary" onClick={handleReset}>
                Limpiar Todo
              </button>

              {activeTab === tabs.length - 1 ? (
                <button className="button button-primary" onClick={handleExportData}>
                  Guardar y Continuar →
                </button>
              ) : (
                <button className="button button-primary" onClick={handleNextTab}>
                  Siguiente →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Data Preview (Development Only) - Comentado para producción */}
        {/* {process.env.NODE_ENV === 'development' && (
          <div className="data-preview" style={{ marginTop: '20px' }}>
            <div className="data-preview-title">Vista Previa de Datos (Solo Desarrollo)</div>
            <pre className="data-preview-content">
              {JSON.stringify(getAllData(), null, 2)}
            </pre>
          </div>
        )} */}
      </main>

      {/* Footer */}
      <footer className="footer">
        <p className="footer-text">© 2024 EVATEST</p>
        <p className="footer-text">Desarrollado por Rodrigo Peñaloza Flores</p>
      </footer>
    </div>
  );
}

export default App;
