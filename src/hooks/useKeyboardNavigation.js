import { useEffect } from 'react';

/**
 * Hook personalizado para navegación con teclado en formularios
 * Permite navegar entre campos usando Enter, flechas arriba y abajo
 */
export const useKeyboardNavigation = () => {
  useEffect(() => {
    const handleKeyNavigation = (e) => {
      const key = e.key;
      const target = e.target;
      
      // Solo procesar en inputs, selects y textareas
      if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
      
      // Excluir inputs hidden y botones
      if (target.type === 'hidden' || target.type === 'button' || target.type === 'submit') return;
      
      // Enter o Flecha Abajo: ir al siguiente campo
      if (key === 'Enter' || key === 'ArrowDown') {
        e.preventDefault();
        
        // Obtener todos los campos interactivos visibles
        const allInputs = Array.from(
          document.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]), select, textarea')
        ).filter(input => {
          // Filtrar solo campos visibles
          const style = window.getComputedStyle(input);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });
        
        const currentIndex = allInputs.indexOf(target);
        const nextInput = allInputs[currentIndex + 1];
        
        if (nextInput) {
          nextInput.focus();
          // Seleccionar todo el texto si es un input de texto o número
          if (nextInput.select && (nextInput.type === 'text' || nextInput.type === 'number' || nextInput.type === 'email' || nextInput.type === 'tel')) {
            nextInput.select();
          }
        }
      }
      
      // Flecha Arriba: ir al campo anterior
      if (key === 'ArrowUp') {
        e.preventDefault();
        
        const allInputs = Array.from(
          document.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]), select, textarea')
        ).filter(input => {
          const style = window.getComputedStyle(input);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });
        
        const currentIndex = allInputs.indexOf(target);
        const prevInput = allInputs[currentIndex - 1];
        
        if (prevInput) {
          prevInput.focus();
          if (prevInput.select && (prevInput.type === 'text' || prevInput.type === 'number' || prevInput.type === 'email' || prevInput.type === 'tel')) {
            prevInput.select();
          }
        }
      }
    };

    // Agregar el listener
    document.addEventListener('keydown', handleKeyNavigation);

    // Cleanup al desmontar
    return () => {
      document.removeEventListener('keydown', handleKeyNavigation);
    };
  }, []);
};

export default useKeyboardNavigation;
