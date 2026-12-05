import React from 'react';

const KeyboardHelper = ({ show = true, compact = false }) => {
  if (!show) return null;

  if (compact) {
    return (
      <div style={{
        backgroundColor: '#e8f4f8',
        padding: '8px 12px',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#0c5460',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '10px',
        border: '1px solid #bee5eb'
      }}>
        <span style={{ fontWeight: 'bold' }}>⌨️ Navegación:</span>
        <kbd style={{ 
          padding: '2px 6px', 
          fontSize: '11px',
          backgroundColor: '#fff',
          border: '1px solid #ccc',
          borderRadius: '3px',
          fontFamily: 'monospace'
        }}>Enter</kbd> o 
        <kbd style={{ 
          padding: '2px 6px', 
          fontSize: '11px',
          backgroundColor: '#fff',
          border: '1px solid #ccc',
          borderRadius: '3px',
          fontFamily: 'monospace'
        }}>↓</kbd> siguiente,
        <kbd style={{ 
          padding: '2px 6px', 
          fontSize: '11px',
          backgroundColor: '#fff',
          border: '1px solid #ccc',
          borderRadius: '3px',
          fontFamily: 'monospace'
        }}>↑</kbd> anterior
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: '#d1ecf1',
      border: '1px solid #bee5eb',
      borderRadius: '6px',
      padding: '12px 16px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    }}>
      <span style={{ fontSize: '24px' }}>⌨️</span>
      <div style={{ flex: 1 }}>
        <strong style={{ color: '#0c5460', display: 'block', marginBottom: '4px' }}>
          Navegación Rápida con Teclado
        </strong>
        <span style={{ color: '#0c5460', fontSize: '13px' }}>
          Presiona <kbd>Enter</kbd> o <kbd>↓</kbd> para ir al siguiente campo, <kbd>↑</kbd> para el anterior
        </span>
      </div>
    </div>
  );
};

export default KeyboardHelper;
