// Utilidades para validación y formateo

export const formatRut = (rut) => {
  // Eliminar puntos y guión
  const cleaned = rut.replace(/[.-]/g, '');
  
  if (cleaned.length < 2) return cleaned;
  
  // Separar el dígito verificador
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  
  // Formatear con puntos
  const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  return `${formatted}-${dv}`;
};

export const validateRut = (rut) => {
  // Eliminar puntos y guión
  const cleaned = rut.replace(/[.-]/g, '');
  
  if (cleaned.length < 2) return false;
  
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1).toUpperCase();
  
  let sum = 0;
  let multiplier = 2;
  
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const expectedDv = 11 - (sum % 11);
  const finalDv = expectedDv === 11 ? '0' : expectedDv === 10 ? 'K' : expectedDv.toString();
  
  return dv === finalDv;
};

export const calculateAge = (birthDate) => {
  if (!birthDate) return '';
  
  // Manejar fecha en formato YYYY-MM-DD (input type="date")
  const birth = new Date(birthDate + 'T00:00:00');
  const today = new Date();
  
  // Calcular años
  let years = today.getFullYear() - birth.getFullYear();
  
  // Calcular meses
  let months = today.getMonth() - birth.getMonth();
  
  // Ajustar si el mes actual es anterior al mes de nacimiento
  if (months < 0) {
    years--;
    months += 12;
  }
  
  // Ajustar si estamos en el mismo mes pero el día no ha llegado
  if (months === 0 && today.getDate() < birth.getDate()) {
    years--;
    months = 11;
  } else if (today.getDate() < birth.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months = 11;
    }
  }
  
  // Retornar formato "X años Y meses"
  if (months === 0) {
    return `${years} años`;
  } else if (months === 1) {
    return `${years} años 1 mes`;
  } else {
    return `${years} años ${months} meses`;
  }
};

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePhone = (phone) => {
  // Validar teléfono chileno (formato flexible)
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 8 && cleaned.length <= 11;
};

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

export const isFormSectionComplete = (sectionData) => {
  return Object.values(sectionData).every(value => value && value.trim() !== '');
};

export const getCompletionPercentage = (sectionData) => {
  const fields = Object.values(sectionData);
  const completed = fields.filter(value => value && value.trim() !== '').length;
  return Math.round((completed / fields.length) * 100);
};
