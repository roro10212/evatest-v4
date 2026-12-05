# ⚡ CHEATSHEET - Comandos Útiles EVATEST 3.0

## 🚀 Comandos de Inicio

```bash
# Navegar al proyecto
cd evatest3.0

# Instalar dependencias (primera vez)
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build

# Vista previa de producción
npm run preview
```

---

## 📦 Gestión de Dependencias

```bash
# Ver dependencias instaladas
npm list

# Actualizar dependencias
npm update

# Instalar nueva dependencia
npm install nombre-paquete

# Instalar dependencia de desarrollo
npm install --save-dev nombre-paquete

# Desinstalar dependencia
npm uninstall nombre-paquete

# Limpiar caché de npm
npm cache clean --force
```

---

## 🔧 Comandos de Desarrollo

```bash
# Iniciar con puerto específico
npm run dev -- --port 3001

# Limpiar y reinstalar
rm -rf node_modules package-lock.json
npm install

# Ver estructura de archivos
ls -la

# Ver tamaño de carpetas
du -sh *

# Buscar archivos
find . -name "*.jsx"

# Contar líneas de código
find src -name "*.jsx" -o -name "*.js" | xargs wc -l
```

---

## 🐛 Debugging

```bash
# Ver errores en consola del navegador
# Abrir DevTools: F12 o Cmd+Option+I (Mac)

# Limpiar puerto ocupado (Linux/Mac)
lsof -ti:3000 | xargs kill -9

# Ver versión de Node
node --version

# Ver versión de npm
npm --version

# Verificar problemas
npm doctor
```

---

## 📝 Git (Control de Versiones)

```bash
# Inicializar repositorio
git init

# Ver estado
git status

# Añadir archivos
git add .

# Commit
git commit -m "Mensaje descriptivo"

# Ver historial
git log --oneline

# Crear rama
git branch nombre-rama

# Cambiar de rama
git checkout nombre-rama

# Fusionar rama
git merge nombre-rama

# Ver diferencias
git diff
```

---

## 🎨 Personalización Rápida

### Cambiar colores principales
```bash
# Editar archivo de estilos
nano src/styles/App.css

# O con editor de código
code src/styles/App.css
```

Buscar y reemplazar:
- `#2196F3` → Tu color azul
- `#4CAF50` → Tu color verde
- `#F44336` → Tu color rojo

### Cambiar puerto
```bash
# Editar vite.config.js
nano vite.config.js

# Cambiar:
server: {
  port: 3000  # Cambiar a tu puerto
}
```

---

## 📊 Inspección de Código

```bash
# Ver estructura del proyecto
tree -L 3 -I node_modules

# Contar componentes
ls src/components/*.jsx | wc -l

# Ver tamaño del bundle
npm run build
du -sh dist/*

# Buscar TODO en código
grep -r "TODO" src/

# Buscar palabra específica
grep -r "palabra" src/
```

---

## 🧪 Testing (Para implementar)

```bash
# Instalar Jest (cuando necesites tests)
npm install --save-dev jest @testing-library/react

# Ejecutar tests
npm test

# Ejecutar tests con coverage
npm test -- --coverage
```

---

## 📦 Deployment

```bash
# Construir para producción
npm run build

# Los archivos estarán en:
ls dist/

# Servir localmente para probar
npx serve dist

# Copiar a servidor (ejemplo)
scp -r dist/* user@server:/path/to/web/
```

---

## 🔍 Búsqueda y Reemplazo

```bash
# Buscar en todos los archivos
grep -r "texto a buscar" src/

# Buscar y reemplazar en un archivo
sed -i 's/viejo/nuevo/g' archivo.jsx

# Buscar archivos por nombre
find . -name "*Tab.jsx"

# Buscar archivos modificados recientemente
find . -mtime -1
```

---

## 💾 Backup y Restauración

```bash
# Crear backup del proyecto
tar -czf evatest3.0_backup_$(date +%Y%m%d).tar.gz evatest3.0/

# Extraer backup
tar -xzf evatest3.0_backup_20241022.tar.gz

# Copiar a ubicación segura
cp -r evatest3.0 /ruta/backup/

# Sincronizar con otra ubicación
rsync -av evatest3.0/ /ruta/destino/
```

---

## 🔐 Seguridad

```bash
# Verificar vulnerabilidades
npm audit

# Arreglar vulnerabilidades automáticamente
npm audit fix

# Arreglar forzadamente
npm audit fix --force

# Ver solo vulnerabilidades críticas
npm audit | grep critical
```

---

## 📱 Responsive Testing

### Usando DevTools del navegador
```
F12 → Toggle Device Toolbar (Ctrl+Shift+M)
```

### Tamaños comunes para probar:
```
Mobile: 375x667 (iPhone SE)
Tablet: 768x1024 (iPad)
Desktop: 1920x1080 (Full HD)
```

---

## 🎯 Atajos de Teclado (VS Code)

```
Ctrl+P → Buscar archivo
Ctrl+Shift+P → Paleta de comandos
Ctrl+` → Toggle terminal
Ctrl+B → Toggle sidebar
Ctrl+/ → Comentar línea
Alt+↑/↓ → Mover línea
Shift+Alt+↓ → Copiar línea
Ctrl+D → Seleccionar siguiente ocurrencia
F2 → Renombrar símbolo
```

---

## 📈 Optimización

```bash
# Analizar bundle size
npm install --save-dev vite-bundle-visualizer
npx vite-bundle-visualizer

# Optimizar imágenes (si usas)
npm install --save-dev imagemin

# Pre-comprimir assets
npm run build
gzip -9 dist/*.js
```

---

## 🌐 Configuración de Hosts Locales

### Agregar dominio local (opcional)
```bash
# Editar hosts (Linux/Mac)
sudo nano /etc/hosts

# Agregar:
127.0.0.1 evatest.local

# Luego acceder a:
http://evatest.local:3000
```

---

## 📋 Comandos de Mantenimiento

```bash
# Limpiar archivos temporales
npm run build
rm -rf dist/

# Actualizar npm
npm install -g npm@latest

# Verificar integridad de archivos
npm install --package-lock-only

# Regenerar package-lock.json
rm package-lock.json
npm install
```

---

## 🆘 Solución de Problemas Comunes

### Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Error: "Port already in use"
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# O cambiar puerto en vite.config.js
```

### Error: "ENOSPC: System limit"
```bash
# Linux
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### Build muy lento
```bash
# Limpiar caché
rm -rf node_modules/.vite
npm run dev
```

---

## 📚 Referencias Rápidas

### Estructura de Componente
```jsx
import React from 'react';

const MiComponente = ({ prop1, prop2 }) => {
  return (
    <div>
      {/* Tu contenido */}
    </div>
  );
};

export default MiComponente;
```

### Hook useState
```jsx
const [estado, setEstado] = useState(valorInicial);
```

### Hook useEffect
```jsx
useEffect(() => {
  // Tu código
  return () => {
    // Limpieza
  };
}, [dependencias]);
```

---

## 🎓 Recursos Adicionales

```
Documentación React: https://react.dev
Documentación Vite: https://vitejs.dev
CSS Tricks: https://css-tricks.com
MDN Web Docs: https://developer.mozilla.org
```

---

## ✅ Checklist de Despliegue

```
□ npm run build ejecutado sin errores
□ Archivos en /dist revisados
□ Probado en diferentes navegadores
□ Probado en mobile/tablet
□ Variables de entorno configuradas
□ Performance checkeada
□ Accesibilidad verificada
□ SEO optimizado (si aplica)
```

---

**Guarda este archivo como referencia rápida! ⚡**

*Última actualización: Octubre 2024*
